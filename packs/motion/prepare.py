#!/usr/bin/env python3
"""Rebuild the motion pack from the official downloads, entirely offline.

Requires NumPy, SciPy, SoundFile and a 7-Zip command. Keep archives compressed. Individual
WAV or FLAC files go alongside them in the source directory. Write to an empty directory.
"""
import argparse
import csv
import hashlib
import io
import json
import math
import re
import runpy
import shutil
import subprocess
import warnings
import wave
from contextlib import ExitStack
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent
RATE = 44100
# high-pass Hz, loudest weighted 80 ms target (dB), gain, pitch, voices, cooldown, priority
PROFILES = {
    "door":  (32, -16.5, .79, .012, 3, .070, 3),
    "motor": (30, -18.5, .76, .007, 2, .130, 2),
    "bed":   (29, -21.0, .61, .000, 1, .350, 1),
    "alarm": (55, -19.0, .65, .000, 2, .145, 4),
    "click": (65, -20.0, .77, .014, 4, .028, 2),
    "small": (48, -18.0, .78, .016, 4, .046, 2),
    "soft":  (60, -20.0, .67, .017, 3, .060, 1),
}


def check(ok, message):
    if not ok:
        raise ValueError(message)


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def read_seven_zip(path):
    tool = shutil.which("7zz") or shutil.which("7z")
    check(tool, "Install the 7-Zip command (7zz or 7z) to read .7z archives")

    def read(name):
        # Stream only the requested file. Nothing from the archive is unpacked
        # to a path on disk. -spd disables wildcard expansion.
        return subprocess.run([tool, "x", "-so", "-spd", "--", str(path.resolve()), name],
                              capture_output=True, check=True).stdout
    return read


def inputs(folder, sources, stack):
    """Verify the archive or direct recording before decoding any sample."""
    readers = {}
    verified = set()
    for key, source in sources.items():
        check(key.startswith("motion-") and source["license"] == "CC0-1.0", key)
        if "archive" in source:
            path = folder / source["archive"]
            check(digest(path) == source["sha256"], f"Archive differs: {path.name}")
            if path.suffix == ".7z":
                readers[key] = read_seven_zip(path)
            else:
                readers[key] = stack.enter_context(ZipFile(path)).read
        else:
            for name, item in source["files"].items():
                check(Path(name).name == name and Path(name).suffix in (".wav", ".flac"), name)
                check(digest(folder / name) == item["sha256"], f"Original differs: {name}")
                verified.add((key, name))

    def read(key, name):
        if key in readers:
            return readers[key](name)
        check((key, name) in verified, f"Unknown source recording: {name}")
        return (folder / name).read_bytes()

    return read


def decode_wav(raw):
    # Preserve nominal 24-bit precision in the log. SciPy returns these as
    # left-justified signed int32. The garage source uses IEEE float WAV.
    info = io.BytesIO(raw)
    try:
        with wave.open(info, "rb") as w:
            width = w.getsampwidth()
    except wave.Error:
        width = 4
    # The source WAVs include editor metadata (e.g. XMP), not needed for PCM.
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", r"Chunk \(non-data\) not understood, skipping it\.",
                                wavfile.WavFileWarning)
        rate, samples = wavfile.read(io.BytesIO(raw))
    return rate, samples, width


def decode(raw, excerpt):
    """Read one source range. All recorded offsets are in native sample frames."""
    if raw.startswith(b"fLaC"):
        with sf.SoundFile(io.BytesIO(raw)) as stream:
            check(stream.subtype in ("PCM_16", "PCM_24"), "Unexpected FLAC format")
            width = 3 if stream.subtype == "PCM_24" else 2
            # libsndfile left-aligns integer samples, matching SciPy's WAV convention.
            rate, samples = stream.samplerate, stream.read(dtype="int32")
    else:
        rate, samples, width = decode_wav(raw)
    channels = 1 if samples.ndim == 1 else samples.shape[1]
    check(channels in (1, 2) and width in (2, 3, 4) and rate in (44100, 48000, 96000)
          and samples.dtype.kind in "if", "Unexpected audio format")
    start, end = 0, len(samples)
    if excerpt:
        t, duration = map(float, excerpt.split("+"))
        start = round(t * rate)
        end = start + round(duration * rate)
    check(0 <= start < end <= len(samples) and end - start <= 15 * rate, "Bad source range")
    x = samples[start:end].reshape(-1, channels).astype(np.float64)
    if samples.dtype.kind == "i":
        x /= 1 << (8 * samples.dtype.itemsize - 1)
    else:
        check(samples.dtype.itemsize == 4, "Expected 32-bit floating point samples")
    peak = np.max(abs(x))
    check(0 < peak < .999, "Silent input or contact with full scale")
    mono = x.mean(axis=1)
    fold_db = 10 * np.log10(np.mean(mono ** 2) / np.mean(x ** 2))
    mix = "mono" if channels == 1 else "mean"
    if fold_db < -4:
        # Retain a single physical channel if the fold-down causes phase loss.
        channel = int(np.argmax(np.mean(x ** 2, axis=0)))
        mono = x[:, channel]
        mix = ("left", "right")[channel]
    return mono, dict(source_hz=rate, source_bits=8*width, channels=channels,
                      encoding="float" if samples.dtype.kind == "f" else "PCM", mix=mix,
                      source_start=start, source_end=end, source_peak=round(peak, 6),
                      fold_db=round(fold_db, 3))


def peak_rms_db(x):
    # Moderate the influence of low engine rumble on the meter, but allow at
    # most 3 dB of compensation. This is a short-term RMS target, not LUFS.
    meter = signal.sosfilt(signal.butter(2, 90, "highpass", fs=RATE, output="sos"), x)
    length = min(len(x), round(.080 * RATE))

    def loudest(y):
        sums = np.concatenate(([0.], np.cumsum(y * y)))
        return 10 * np.log10(np.max(sums[length:] - sums[:-length]) / length)

    return max(loudest(meter), loudest(x) - 3)


def edit(raw, profile, excerpt):
    # A sustained sound may need a longer exit than a short impact.
    excerpt, _, tail_ms = excerpt.partition("@")
    x, meta = decode(raw, excerpt)
    hz, target = PROFILES[profile][:2]
    r = meta["source_hz"]
    x = signal.sosfilt(signal.butter(2, hz, "highpass", fs=r, output="sos"), x)
    # Fixed-length engine/road excerpts are deliberately not presented as loops.
    bed = profile == "bed"
    if not bed:
        block = max(1, r // 1000)
        env = np.sqrt((np.pad(x, (0, -len(x) % block)).reshape(-1, block)**2).mean(axis=1))
        first = np.flatnonzero(abs(x) > np.max(abs(x)) * .067)[0]
        last = np.flatnonzero(env >= env.max() * .006)[-1]
        a = max(0, int(first) - round(.0035 * r))
        b = min(len(x), int((last+1) * block) + round(.075 * r))
        x = x[a:b]
        meta["source_end"] = meta["source_start"] + b
        meta["source_start"] += a
    if r != RATE:
        gcd = math.gcd(r, RATE)
        x = signal.resample_poly(x, RATE//gcd, r//gcd, window=("kaiser", 8.0))
    rise = round((.0045 if bed else .00055) * RATE)
    tail = float(tail_ms) / 1000 if tail_ms else (.12 if bed else .019)
    check(0 < tail <= 1, "Fade duration outside (0, 1000] ms")
    fall = min(len(x)//4, round(tail * RATE))
    check(len(x) > rise + fall and fall > 1, "Clip too short")
    x[-fall:] *= .5 + .5 * np.cos(np.linspace(0, math.pi, fall))
    # A sharp first sample or sample-rate conversion can move the useful
    # attack. Recheck *after* the fade; keep the edit offset for provenance.
    trim = 0
    for _ in range(3):
        check(len(x) > rise + fall, "Check attack")
        faded = x.copy()
        faded[:rise] *= .5 - .5 * np.cos(np.linspace(0, math.pi, rise))
        hit = int(np.flatnonzero(abs(faded) > np.max(abs(faded)) * .061)[0])
        if hit < .0075 * RATE:
            x = faded
            break
        advance = hit - rise - round(.002 * RATE)
        x = x[advance:]
        trim += advance
    else:
        raise ValueError("Check onset alignment")
    # No compressor. Use the lesser of the level target and a 4x peak ceiling.
    peak = np.max(abs(signal.resample_poly(x, 4, 1)))
    scale = min(.695 / peak, 10 ** ((target - peak_rms_db(x)) / 20))
    pcm = np.rint(x * scale * 32767).astype("<i2")
    sample_peak = np.max(abs(pcm.astype(np.int32)))
    check(4000 < sample_peak < 23200 and pcm[0] == pcm[-1] == 0, "Bad output peak or edge")
    onset = int(np.flatnonzero(abs(pcm) > sample_peak * .06)[0])
    check(onset < .008 * RATE, "Late first transient")
    meta.update(highpass_hz=hz, trim_output_frames=trim, fade_in_frames=rise, fade_out_frames=fall,
                gain_db=round(20 * np.log10(scale), 4), output_frames=len(pcm),
                onset_frames=onset, output_peak_dbfs=round(20 * np.log10(sample_peak / 32768), 3))
    return pcm.tobytes(), meta


def per_take(row, key, count):
    """Use a shared field or one pipe-separated field per original recording."""
    values = row[key].split("|")
    check(len(values) in (1, count), f"{row['id']}: wrong number of {key} values")
    return values * count if len(values) == 1 else values


def build(folder, out):
    sources = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    with (ROOT / "selection.tsv").open(encoding="utf-8", newline="") as f:
        spec = list(csv.DictReader(f, delimiter="\t"))
    seen, events, edits, takes = set(), {}, [], {}
    with ExitStack() as stack:
        read = inputs(folder, sources, stack)
        for row in spec:
            event, profile = row["id"], row["profile"]
            check(re.fullmatch(r"motion_[a-z0-9_]+", event) and event not in events, event)
            originals = row["files"].split("|")
            credits = per_take(row, "source", len(originals))
            excerpts = per_take(row, "excerpt", len(originals))
            files = []
            for i, (src, original, excerpt) in enumerate(zip(credits, originals, excerpts), 1):
                check((src, original) not in seen, f"Repeated source {original}")
                seen.add((src, original))
                name = f"{event}-{i:02d}.wav"
                raw = read(src, original)
                try:
                    pcm, params = edit(raw, profile, excerpt)
                except ValueError as error:
                    raise ValueError(f"{original}: {error}") from error
                edits.append(dict(file=name, source=src, original=original,
                                  original_sha256=hashlib.sha256(raw).hexdigest(),
                                  **params, pcm_sha256=hashlib.sha256(pcm).hexdigest()))
                takes[name] = pcm
                files.append(name)
            gain, pitch, voices, cooldown, priority = PROFILES[profile][2:]
            tags = list(dict.fromkeys([row["section"], *row["tags"].split()]))
            events[event] = dict(label=row["label"], group="motion", tags=tags,
                                 originals=originals, files=files, sources=list(dict.fromkeys(credits)),
                                 gain=gain, pitch=pitch, voices=voices,
                                 cooldown=cooldown, priority=priority)
            if len(events[event]["sources"]) > 1:
                events[event]["take_sources"] = credits
    check(len(set(e["pcm_sha256"] for e in edits)) == len(takes), "Duplicate PCM")
    check(len(set(e["original_sha256"] for e in edits)) == len(takes), "Duplicate originals")
    out.mkdir(parents=True, exist_ok=True)
    check(not any(out.iterdir()), "Choose an empty output directory")
    for name, data in takes.items():
        with wave.open(str(out / name), "wb") as w:
            w.setparams((1, 2, RATE, 0, "NONE", "NONE"))
            w.writeframes(data)
    (out / "edits.json").write_text(json.dumps(edits, ensure_ascii=False, indent=2) + "\n",
                                    encoding="utf-8")
    bank = json.dumps(dict(sources=sources, events=events), ensure_ascii=False, indent=2)
    (out / "pack.json").write_text(bank + "\n", encoding="utf-8")
    helper = ROOT.parents[1] / "tools" / "build_packs.py"
    if helper.is_file():
        # Reuse the repository's file:// preview without generating the combined
        # library or writing to another pack. Staging directories may have any name.
        api = runpy.run_path(str(helper))
        rows = api["read_pack"](out)
        for row in rows:
            row["group"] = "motion"
            row["section"] = row["tags"][0]
        (out / "index.html").write_text(api["page"](rows, True), encoding="utf-8")
    seconds = sum(e["output_frames"] for e in edits) / RATE
    print(f"{len(events)} events, {len(takes)} WAV, {seconds:.3f} s, {len(sources)} sources")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("sources", type=Path, help="Directory of source ZIPs and WAVs")
    cli.add_argument("--out", required=True, type=Path, help="Empty destination")
    opt = cli.parse_args()
    build(opt.sources, opt.out)
