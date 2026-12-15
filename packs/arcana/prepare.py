#!/usr/bin/env python3
"""Rebuild Arcana from its pack.json selection and hash-pinned author releases."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import re
import subprocess
import urllib.request
import wave
from zipfile import ZipFile

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent
RATE = 32000
TARGET = {"奇幻": -21, "恐怖": -22, "科幻": -22, "界面": -24}
PEAK = 10 ** (-3.2 / 20)
HIGH_PASS = signal.butter(2, 24, "highpass", fs=RATE, output="sos")
BRIGHT = signal.butter(1, 6400, "lowpass", fs=RATE, output="sos")
REGION = re.compile(r"^(.+?) @ ([0-9.]+)-([0-9.]+) s$")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def get_release(source, cache, fetch):
    name = source["archive"]
    url = "https://opengameart.org/sites/default/files/" + name
    if not re.fullmatch(r"[A-Za-z0-9_.-]+", name) or url != source["download_url"]:
        raise ValueError("Unexpected download URL for " + name)
    path = cache / name
    if not path.exists() and fetch:
        print("Fetching", name, flush=True)
        with urllib.request.urlopen(url, timeout=240) as body:
            data = body.read(source["bytes"] + 1)
        if len(data) != source["bytes"] or digest(data) != source["sha256"]:
            raise ValueError("Download differs from audited release: " + name)
        with path.open("xb") as out:
            out.write(data)
    if not path.is_file() or digest(path.read_bytes()) != source["sha256"]:
        raise ValueError("Missing or changed release, check source and rights: " + name)
    return path


def read_member(path, member, bsdtar):
    # Read selected streams only. No archive paths are extracted to disk.
    if path.suffix == ".zip":
        with ZipFile(path) as z:
            return z.read(member)
    if path.suffix == ".7z":
        return subprocess.check_output([bsdtar, "-xOf", str(path), member])
    if member != path.name:
        raise ValueError("File mismatch: " + member)
    return path.read_bytes()


def make_jobs(pack, releases, bsdtar):
    seen = set()
    for event_id, event in pack["events"].items():
        if not event_id.startswith("arcana_") or event["group"] != "arcana":
            raise ValueError(event_id)
        if len(event["files"]) != len(event["originals"]):
            raise ValueError("Missing original: " + event_id)
        for number, (name, original) in enumerate(zip(event["files"], event["originals"]), 1):
            expected = f"{event_id}-{number:02d}.wav"
            if name != expected or Path(name).name != name or name in seen:
                raise ValueError(name)
            seen.add(name)
            region = REGION.fullmatch(original)
            member = region[1] if region else original
            # Multiple sources in one event are distinct files or archives, not layers.
            matches = []
            for sid in event["sources"]:
                path = releases[sid]
                if path.suffix == ".zip":
                    with ZipFile(path) as z:
                        if member in z.namelist():
                            matches.append(sid)
                elif path.name == member or (path.suffix == ".7z" and member.startswith("dark_magic/")):
                    matches.append(sid)
            if len(matches) != 1:
                raise ValueError("Ambiguous source: " + original)
            sid = matches[0]
            raw = read_member(releases[sid], member, bsdtar)
            yield name, event["tags"][0], sid, member, raw, region


def weighted_level(x):
    # K-weighting at 32 kHz (high shelf and RLB), max sliding 150 ms mean square.
    # This is a short-cue level proxy, not integrated programme LUFS.
    k = math.tan(math.pi * 1681.974450955533 / RATE)
    vh = 10 ** (3.999843853973347 / 20)
    vb = vh ** .4996667741545416
    q = .7071752369554196
    a = [1 + k/q + k*k, 2*(k*k-1), 1-k/q+k*k]
    b = [vh+vb*k/q+k*k, 2*(k*k-vh), vh-vb*k/q+k*k]
    y = signal.lfilter(b, a, x)
    k = math.tan(math.pi * 38.13547087602444 / RATE)
    q = .5003270373238773
    a = np.array([1+k/q+k*k, 2*(k*k-1), 1-k/q+k*k])
    y = signal.lfilter([1, -2, 1], a/a[0], y)
    n = min(len(x), round(.150 * RATE))
    cs = np.cumsum(np.r_[0., y*y])
    return 10 * math.log10(np.max(cs[n:] - cs[:-n]) / n)


def db(x):
    return 20 * math.log10(x)


def peak4(x):
    return max(np.max(abs(x)), np.max(abs(signal.resample_poly(x, 4, 1))))


def render(job, ffmpeg):
    name, theme, sid, member, raw, region = job
    decoded = subprocess.check_output(
        [ffmpeg, "-nostdin", "-v", "error", "-protocol_whitelist", "pipe",
         "-i", "pipe:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "pipe:1"], input=raw)
    x = np.frombuffer(decoded, dtype="<f4").astype(np.float64)
    # The float route leaves headroom during stereo summing.
    x = signal.sosfilt(HIGH_PASS, x)
    x = .60*x + .40*signal.sosfilt(BRIGHT, x)
    start, end = 0, len(x)
    if region:
        start, end = [round(float(t)*RATE) for t in region.groups()[1:]]
    if not 0 <= start < end <= len(x):
        raise ValueError("Source range: " + name)
    env = abs(x[start:end])
    pk = env.max()
    if not np.isfinite(pk) or pk < 1e-4:
        raise ValueError("No signal: " + name)
    # Protect the transient with 3 ms of pre-roll. Long excerpts have softer edges.
    original_start = start
    start += max(0, int(np.argmax(env >= pk*.065)) - round(.003*RATE))
    end -= max(0, int(np.argmax(env[::-1] >= pk*.002)) - round(.05*RATE))
    x = x[start:end].copy()
    if not 128 < len(x) <= RATE*15:
        raise ValueError("Length: " + name)
    attack = round(RATE*(.005 if region and start == original_start else .0007))
    release = min(len(x)//5, round((.4 if region else .025)*RATE))
    x[:attack] *= np.sin(np.linspace(0, math.pi/2, attack)) ** 2
    x[-release:] *= np.cos(np.linspace(0, math.pi/2, release)) ** 2
    level = weighted_level(x)
    # Keep 3 dB of headroom even between samples, and avoid over-amplifying lows.
    gain = min(PEAK/peak4(x), max(.13/np.max(abs(x)), 10**((TARGET[theme]-level)/20)))
    pcm = np.rint(x * gain * 32767).astype("<i2")
    y = pcm.astype(np.float64) / 32768
    peak = np.max(abs(y))
    true_peak = peak4(y)
    onset = int(np.argmax(abs(y) > .06*peak))
    if (true_peak > .708 or not .122 < peak < .709 or onset >= .008*RATE
            or pcm[0] or pcm[-1]):
        raise ValueError(f"QC: {name}, peak={peak}, oversampled={true_peak}, onset={onset}")
    data = pcm.tobytes()
    info = dict(file=name, source=sid, member=member, source_sha256=digest(raw),
                first_frame=start, end_frame_exclusive=end, fade_in_frames=attack,
                fade_out_frames=release, gain_db=round(db(gain), 5), onset_ms=round(onset*1000/RATE, 4),
                sample_peak_dbfs=round(db(peak), 4), peak_4x_dbfs=round(db(true_peak), 4),
                weighted_150ms_db=round(weighted_level(y), 3), pcm_sha256=digest(data))
    envelope = np.array([np.max(abs(s)) for s in np.array_split(y, 80)])
    bars = np.rint(np.sqrt(envelope/peak)*255).astype("u1")
    preview = [round(len(y)/RATE, 3), sid, base64.b64encode(bars).decode("ascii")]
    return info, data, preview


def build(args):
    pack = json.loads((ROOT/"pack.json").read_text(encoding="utf-8"))
    if args.cache.resolve() == args.out.resolve():
        raise ValueError("Separate the original files from the rebuilt pack")
    if args.out.exists() and any(args.out.iterdir()):
        raise ValueError("Choose a new or empty output directory")
    sources = pack["sources"]
    for key, src in sources.items():
        if (not key.startswith("arcana-") or src["license"] != "CC0-1.0"
                or src["license_url"] != "https://creativecommons.org/publicdomain/zero/1.0/"
                or not src["author"] or not src["url"].startswith("https://opengameart.org/")):
            raise ValueError("Unreviewed source: " + key)
    if args.fetch:
        args.cache.mkdir(parents=True, exist_ok=True)
    releases = {k: get_release(s, args.cache, args.fetch) for k, s in sources.items()}
    jobs = make_jobs(pack, releases, args.bsdtar)
    with ThreadPoolExecutor(4) as pool:
        clips = list(pool.map(lambda job: render(job, args.ffmpeg), jobs))
    if len({info["pcm_sha256"] for info, _, _ in clips}) != len(clips):
        raise ValueError("Duplicate PCM")
    # A long source may contain separate, non-overlapping cues.
    by_member = {}
    for info, _, _ in clips:
        cuts = by_member.setdefault(info["source_sha256"], [])
        a, b = info["first_frame"], info["end_frame_exclusive"]
        if any(a < end and b > start for start, end in cuts):
            raise ValueError("Overlapping reuse: " + info["file"])
        cuts.append((a, b))
    args.out.mkdir(parents=True, exist_ok=True)
    preview = {}
    with (args.out/"processing.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, list(clips[0][0]), lineterminator="\n")
        writer.writeheader()
        for info, data, visual in clips:
            writer.writerow(info)
            name = info["file"]
            preview[name] = visual
            with wave.open(str(args.out/name), "wb") as wav:
                wav.setparams((1, 2, RATE, 0, "NONE", "NONE"))
                wav.writeframes(data)
    # File URLs can't reliably fetch JSON. This compact index uses only local WAVs.
    catalog = dict(authors={k: [v["author"], v["title"], v["url"]] for k,v in sources.items()},
                   items=[[key, e["label"], e["tags"], [preview[name] for name in e["files"]]]
                          for key,e in pack["events"].items()])
    (args.out/"catalog.js").write_text("window.ARCANA=" + json.dumps(
        catalog, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    for file in ("pack.json", "prepare.py", "index.html", "README.md"):
        if (ROOT/file).is_file():
            (args.out/file).write_bytes((ROOT/file).read_bytes())
    print(f"{len(pack['events'])} events / {len(clips)} WAV / {sum(len(c[1]) for c in clips)/RATE/2:.3f} s")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, required=True, help="Directory for original CC0 files")
    cli.add_argument("--fetch", action="store_true", help="Download missing originals from their official links")
    cli.add_argument("--out", type=Path, required=True, help="New or empty output directory")
    cli.add_argument("--ffmpeg", default="ffmpeg")
    cli.add_argument("--bsdtar", default="bsdtar", help="bsdtar with 7z support for Dark Magic")
    build(cli.parse_args())
