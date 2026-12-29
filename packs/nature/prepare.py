#!/usr/bin/env python3
"""Build or verify a long audio pack. Requires Python 3.9+, NumPy, FFmpeg with libopus."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import zlib

import numpy as np

HERE = Path(__file__).resolve().parent
HZ = 48000
LICENSE = "https://creativecommons.org/publicdomain/zero/1.0/"
PCM = ["-f", "f32le", "-ar", str(HZ), "-ac", "2"]
FFMPEG = "ffmpeg"


def sha(path):
    digest = hashlib.sha256()
    with path.open("rb") as src:
        for part in iter(lambda: src.read(1 << 20), b""):
            digest.update(part)
    return digest.hexdigest()


def ff(args, data=None, logs=False):
    cmd = [FFMPEG, "-hide_banner", "-nostdin", "-v", "info" if logs else "error", *args]
    result = subprocess.run(cmd, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors="replace")[-1500:])
    return result.stderr.decode(errors="replace") if logs else result.stdout


def unpack_member(chunk, spec):
    # The public ZIP's central directory supplies the member's byte offset and CRC.
    # Range responses begin with a ZIP local header, followed by raw deflate data.
    head = struct.unpack_from("<4s5H3I2H", chunk)
    name_size, extra_size = head[-2:]
    start = 30 + name_size + extra_size
    if (head[0] != b"PK\x03\x04" or head[3] != 8 or
            chunk[30:30 + name_size].decode() != spec["member"]):
        raise ValueError("ZIP member header does not match the recording")
    raw = zlib.decompress(chunk[start:start + spec["deflated"]], -15)
    if zlib.crc32(raw) != spec["crc32"]:
        raise ValueError("ZIP member CRC mismatch")
    return raw


def fetch(spec, cache, online):
    source = cache / spec["cache"]
    if source.exists():
        if sha(source) != spec["source_sha256"]:
            raise ValueError(f"Wrong source hash: {source.name}")
        return source
    if not online:
        raise FileNotFoundError(f"{source.name} is missing. Supply original files or add --download.")
    cache.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        part = Path(tmp) / "download"
        opts = ["curl", "-fsSL", "--proto", "=https", "--proto-redir", "=https",
                "--connect-timeout", "30", "--max-time", "1800", "-A",
                "NaturePack/1.0 (individual CC0 field recording download)", "-o", str(part)]
        limit = spec["bytes"]
        if "member" in spec:
            first = spec["offset"]
            last = first + spec["deflated"] + 256
            limit = last - first + 1
            opts += ["--range", f"{first}-{last}"]
        subprocess.run(opts + ["--max-filesize", str(limit), spec["download"]], check=True)
        if "member" in spec:
            part.write_bytes(unpack_member(part.read_bytes(), spec))
        if part.stat().st_size != spec["bytes"] or sha(part) != spec["source_sha256"]:
            raise ValueError(f"Original changed: {source.name}. Review its rights and content.")
        os.replace(part, source)
    return source


def loudness(data):
    log = ff([*PCM, "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
             data.astype("<f4").tobytes(), logs=True).split("Summary:")[-1]
    return (float(re.search(r"I:\s+([-\d.]+) LUFS", log)[1]),
            float(re.search(r"Peak:\s+([-\d.]+) dBFS", log)[1]))


def decode(path, spec=None):
    args = ["-i", str(path), "-map", "0:a:0", "-vn"]
    if spec:
        first = round(spec["start"] * HZ)
        count = round((spec["duration"] + spec["overlap"]) * HZ)
        filters = [f"aresample={HZ}", f"atrim=start_sample={first}:end_sample={first+count}",
                   "asetpts=PTS-STARTPTS", f"highpass=f={spec['highpass']}:p=2"]
        args += ["-af", ",".join(filters)]
    raw = ff([*args, *PCM, "-"])
    data = np.frombuffer(raw, "<f4").reshape(-1, 2)
    if spec and len(data) != count:
        raise ValueError(f"{path.name} needs {count} frames, decoded {len(data)}")
    return data


def crossfade(x, n):
    # The last frame now leads into x[n] at the start of the file.
    # The two channels follow identical envelopes to preserve the stereo image.
    if n <= 0 or len(x) <= 2*n:
        raise ValueError("Overlap must be shorter than half the source excerpt")
    phase = np.linspace(0, np.pi/2, n, dtype=np.float64)[:, None]
    blend = x[-n:] * np.cos(phase) + x[:n] * np.sin(phase)
    return np.concatenate((x[n:-n], blend.astype("<f4")))


def set_level(x):
    # Reduce isolated peaks across both channels, keeping the gain envelope
    # continuous across the loop. Work in 1 ms blocks, then interpolate.
    lufs, peak = loudness(x)
    gain = round(min(-23.0 - lufs, 8.0 - peak), 1)
    samples = x * (10 ** (gain / 20))
    attenuation = 0.0
    if peak + gain > -4.0:
        block = HZ // 1000
        peaks = np.max(np.abs(samples.reshape(-1, block, 2)), axis=(1, 2))
        needed = np.maximum(0, 20*np.log10(np.maximum(peaks, 1e-8)) + 4.0)
        envelope = np.maximum(needed, np.roll(needed, 1))
        for width, direction in ((6, -1), (90, 1)):
            for i in range(1, width):
                coeff = 0.5 + 0.5 * math.cos(math.pi*i/width)
                np.maximum(envelope, np.roll(needed, direction*i + (direction > 0))*coeff,
                           out=envelope)
        attenuation = float(envelope.max())
        ramp = np.linspace(0, 1, block, endpoint=False, dtype=np.float32)
        db_curve = envelope[:, None] + np.diff(envelope, append=envelope[0])[:, None]*ramp
        samples *= (10 ** (-db_curve.reshape(-1, 1) / 20))
    return samples.astype("<f4"), gain, attenuation


def render(src, spec, path):
    x = decode(src, spec)
    if spec["overlap"]:
        audio = crossfade(x, round(spec["overlap"] * HZ))
        edge_edit = f"首尾等功率交叉淡化 {spec['overlap']:g} 秒"
    else:
        audio = x.copy()
        for edge, length in [(audio, HZ//2), (audio[::-1], HZ*2)]:
            edge[:length] *= np.sin(np.linspace(0, np.pi/2, length))[:, None]**2
        edge_edit = "淡入 0.5 秒，淡出 2 秒，单次播放"
    audio, gain, reduction = set_level(audio)
    payload = audio.tobytes()
    # Shorter Ogg pages improve local media clock estimates on two VBR tracks.
    # This controls the container only, leaving Opus frames and fades intact.
    page_ms = spec.get("page_ms")
    if page_ms is not None and page_ms not in (60, 80):
        raise ValueError("Unsupported Ogg page interval")
    page_args = ["-page_duration", str(page_ms*1000)] if page_ms else []
    ff([*PCM, "-i", "-", "-map_metadata", "-1", "-c:a", "libopus", "-application", "audio",
        "-b:a", "192k", "-vbr", "on", "-compression_level", "10", "-fflags", "+bitexact",
        "-flags:a", "+bitexact", *page_args, "-f", "ogg", "-y", str(path)], payload)
    end = spec["start"] + spec["duration"] + spec["overlap"]
    dynamics = f"双声道联动限峰，最大衰减 {reduction:.1f} dB。" if reduction >= 0.05 else ""
    changes = (f"原音轨 {spec['start']:g}–{end:g} 秒，{spec['highpass']} Hz 二阶高通，"
               f"{edge_edit}，增益 {gain:+.1f} dB。{dynamics}"
               "48 kHz 双声道 Ogg Opus，目标码率 192 kb/s。")
    if page_ms:
        changes += f"Ogg 目标分页间隔 {page_ms} 毫秒。"
    metadata = {"section": spec["section"]} if "section" in spec else {}
    return dict(id=spec["id"], label=spec["label"], file=path.name, duration=spec["duration"], **metadata,
                loop=bool(spec["overlap"]), tags=spec["tags"], author=spec["author"], source=spec["source"], license="CC0-1.0",
                license_url=LICENSE, changes=changes, sha256=sha(path))


def check(path, track):
    if path.stat().st_size >= 25_000_000 or sha(path) != track["sha256"]:
        raise ValueError(f"Size or hash mismatch for {path.name}")
    with path.open("rb") as f:
        head = f.read(80)
    opus = head.find(b"OpusHead")
    if not head.startswith(b"OggS") or opus < 0 or head[opus+9] != 2:
        raise ValueError(f"Expected stereo Ogg Opus: {path.name}")
    x = decode(path)
    if len(x) != round(track["duration"]*HZ) or not np.isfinite(x).all():
        raise ValueError(f"Bad length or PCM: {path.name}")
    lufs, peak = loudness(x)
    corr = float(np.corrcoef(x.T)[0, 1])
    jump = float(np.max(np.abs(x[-1] - x[0])))
    edge = np.concatenate((x[-HZ:], x[:HZ]))
    scale = float(np.quantile(np.abs(np.diff(edge, axis=0)), .999))
    ratio = jump / max(scale, 1e-9)
    print(f"{track['id']:29s} {len(x)/HZ:5.1f}s {lufs:5.1f} LUFS {peak:5.1f} dBTP "
          f"corr={corr:.4f} boundary={ratio:.2f}", flush=True)
    if peak > -1 or not (-30 < lufs < -20) or not (-.5 < corr < .997) or ratio > 1.5:
        raise ValueError(f"Inspect level, channel correlation or loop boundary: {path.name}")


def main():
    global FFMPEG
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ffmpeg", default=os.environ.get("FFMPEG", "ffmpeg"))
    parser.add_argument("--cache", type=Path, help="Original recordings, outside the pack")
    parser.add_argument("--pack", type=Path, default=HERE, help="Folder with sources.json")
    parser.add_argument("--out", type=Path, help="Defaults to the source manifest folder")
    parser.add_argument("--download", action="store_true", help="Fetch missing public originals")
    parser.add_argument("--check", action="store_true", help="Verify outputs offline")
    args = parser.parse_args()
    FFMPEG = args.ffmpeg
    specs = json.loads((args.pack / "sources.json").read_text("utf-8"))["recordings"]
    ids = [s["id"] for s in specs]
    if (not specs or len(set(ids)) != len(ids) or
            len({s["cache"] for s in specs}) != len(ids) or
            len(set(s["source_sha256"] for s in specs)) != len(ids)):
        raise ValueError("Duplicate or missing recordings")
    for s in specs:
        if (not re.fullmatch("(nature|city)_[a-z0-9_]+", s["id"]) or
                not re.fullmatch("[a-z0-9_.-]+", s["cache"]) or s["cache"] in (".", "..") or
                s["license"] != "CC0-1.0" or not s["source"].startswith("https://") or
                not s["download"].startswith("https://")):
            raise ValueError("Invalid recording specification")
    out = (args.out or args.pack).resolve()
    manifest = out / "ambience.json"
    if args.check:
        tracks = json.loads(manifest.read_text("utf-8"))["tracks"]
        if [t["id"] for t in tracks] != ids or len({t["sha256"] for t in tracks}) != len(ids):
            raise ValueError("Manifest IDs or hashes do not match")
        for track, spec in zip(tracks, specs):
            if (track["file"] != spec["id"] + ".ogg" or track["loop"] is not bool(spec["overlap"]) or
                    track["license_url"] != LICENSE or track.get("section") != spec.get("section") or
                    any(track[k] != spec[k] for k in ("source","author","label","duration","license","tags"))):
                raise ValueError(f"Metadata mismatch: {track['id']}")
            check(out / track["file"], track)
        return
    if args.cache is None:
        parser.error("Supply --cache for builds, or --check to validate without source files")
    out.mkdir(parents=True, exist_ok=True)
    tracks = []
    with tempfile.TemporaryDirectory() as tmp:
        for spec in specs:
            src = fetch(spec, args.cache, args.download)
            path = Path(tmp) / (spec["id"] + ".ogg")
            track = render(src, spec, path)
            check(path, track)
            tracks.append(track)
        for track in tracks:
            shutil.copyfile(Path(tmp) / track["file"], out / track["file"])
    manifest.write_text(json.dumps({"tracks": tracks}, ensure_ascii=False, indent=2)+"\n", "utf-8")


if __name__ == "__main__":
    main()
