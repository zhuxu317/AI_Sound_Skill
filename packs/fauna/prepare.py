#!/usr/bin/env python3
"""Verify the fauna pack or rebuild it from the listed WAVs. No network or dependencies."""
import argparse
from array import array
from hashlib import sha256
import io
import json
import math
from pathlib import Path
import sys
import wave

ROOT = Path(__file__).resolve().parent
LICENSE = "https://creativecommons.org/publicdomain/zero/1.0/"


def check(ok, message):
    if not ok:
        raise ValueError(message)


def digest(raw):
    return sha256(raw).hexdigest()


def unpack(raw, bits):
    if bits == 16:
        samples = array("h", raw)
        if sys.byteorder != "little":
            samples.byteswap()
        return [s / 32768 for s in samples]
    check(bits == 24, "Expected PCM16 or PCM24 input")
    return [int.from_bytes(raw[i:i+3], "little", signed=True) / 8388608
            for i in range(0, len(raw), 3)]


def downsample(x):
    # 96 to 48 kHz only. Centred 129-tap Blackman-windowed sinc at 21 kHz.
    half = 64
    cutoff = 21000 / 96000
    kernel = []
    for i in range(-half, half + 1):
        phase = math.pi * i
        sinc = 2 * cutoff if i == 0 else math.sin(2 * cutoff * phase) / phase
        window = .42 + .5 * math.cos(phase / half) + .08 * math.cos(2 * phase / half)
        kernel.append(sinc * window)
    total = sum(kernel)
    taps = [(j, v / total) for j, v in enumerate(kernel)]
    padded = [0.] * half + x + [0.] * half
    return [sum(padded[i + j] * v for j, v in taps) for i in range(0, len(x), 2)]


def process(folder, edit):
    """Decode exactly the recorded source interval. Time and pitch stay linked to the original."""
    name = edit["original"]
    raw = (folder / name).read_bytes()
    check(digest(raw) == edit["original_sha256"], f"Changed original {name}")
    start, end = edit["source_start"], edit["source_end"]
    rate, bits, channels = edit["source_hz"], edit["source_bits"], edit["channels"]
    with wave.open(io.BytesIO(raw)) as w:
        check((w.getframerate(), 8*w.getsampwidth(), w.getnchannels()) ==
              (rate, bits, channels), f"Unexpected format in {name}")
        check(0 <= start < end <= w.getnframes() and end-start <= 15*rate, name)
        w.setpos(start)
        x = unpack(w.readframes(end - start), bits)
    check(len(x) == (end-start)*channels and channels in (1, 2), name)
    if channels == 2:
        x = [(a+b)/2 for a, b in zip(x[::2], x[1::2])]
    if rate == 96000:
        x = downsample(x)
        rate //= 2
    check(rate == edit["output_hz"] and rate in (44100, 48000), name)

    # Second-order Butterworth high-pass. Independent state for each take.
    k = math.tan(math.pi * edit["highpass_hz"] / rate)
    b = 1 / (1 + math.sqrt(2)*k + k*k)
    a1 = 2 * (k*k - 1) * b
    a2 = (1 - math.sqrt(2)*k + k*k) * b
    x1 = x2 = y1 = y2 = 0.
    for i, sample in enumerate(x):
        x[i] = b * (sample - 2*x1 + x2) - a1*y1 - a2*y2
        x2, x1, y2, y1 = x1, sample, y1, x[i]
    lead, tail = edit["fade_in_frames"], edit["fade_out_frames"]
    check(min(lead, tail) > 1 and lead + tail < len(x), name)
    for count, reverse in ((lead, False), (tail, True)):
        for i in range(count):
            x[-1-i if reverse else i] *= .5 - .5*math.cos(math.pi*i/(count-1))
    return x


def render(folder, edit):
    gain = 32768 * 10**(edit["gain_db"] / 20)
    pcm = array("h", (round(s * gain) for s in process(folder, edit)))
    if sys.byteorder != "little":
        pcm.byteswap()
    return pcm.tobytes()


def write_wav(path, rate, pcm):
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, rate, 0, "NONE", "NONE"))
        w.writeframes(pcm)


def run(originals=None, out=None):
    folder = out or ROOT
    if originals is not None:
        check(out is not None, "Specify an empty output directory with --out")
        folder.mkdir(parents=True, exist_ok=True)
        check(not any(folder.iterdir()), "Output must be empty")
    manifest = ROOT if originals is not None else folder
    bank = json.loads((manifest / "pack.json").read_text(encoding="utf-8"))
    edits = json.loads((manifest / "edits.json").read_text(encoding="utf-8"))
    sources = bank["sources"]
    expected = {}
    for key, event in bank["events"].items():
        check(key.startswith("fauna_") and event["group"] == "fauna" and event["tags"], key)
        names, takes = event["files"], event["take_sources"]
        check(len(names) == len(takes) == len(event["originals"]) == len(event["sha256"]) and
              set(takes) == set(event["sources"]), key)
        for name, original, take, wav in zip(names, event["originals"], takes, event["sha256"]):
            check(name not in expected and name.startswith(key + "-"), name)
            check(all(Path(f).name == f and f.endswith(".wav") for f in (name, original)), name)
            expected[name] = (original, take, wav)
    check(len(edits) == len(expected) == len(sources) > 0, "Incomplete manifest")
    for field in ("source", "original_sha256", "pcm_sha256"):
        check(len({e[field] for e in edits}) == len(edits), f"Duplicate {field}")
    for e in edits:
        name, rate = e["file"], e["output_hz"]
        check(expected.pop(name) == (e["original"], e["source"], e["wav_sha256"]), name)
        src = sources[e["source"]]
        check(src["license"] == "CC0-1.0" and src["license_url"] == LICENSE and
              src["sha256"] == e["original_sha256"] and src["original"] == e["original"], name)
        if originals is not None:
            raw = render(originals, e)
        else:
            with wave.open(str(folder/name)) as w:
                check((w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()) ==
                      (1, 2, rate, e["output_frames"]), name)
                raw = w.readframes(w.getnframes())
        check(rate in (44100, 48000) and 0 < len(raw) == 2*e["output_frames"] <= 30*rate
              and any(raw) and digest(raw) == e["pcm_sha256"], f"Check PCM for {name}")
        if originals is not None:
            write_wav(folder/name, rate, raw)
        check(digest((folder/name).read_bytes()) == e["wav_sha256"], f"Check WAV for {name}")
    if originals is not None:
        for name in ("pack.json", "edits.json"):
            (folder/name).write_bytes((manifest/name).read_bytes())
    seconds = sum(e["output_frames"]/e["output_hz"] for e in edits)
    print(f'{len(bank["events"])} events, {len(edits)} WAV, {seconds:.3f} seconds')


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    mode = cli.add_mutually_exclusive_group(required=True)
    mode.add_argument("originals", type=Path, nargs="?", help="Directory of original WAVs")
    mode.add_argument("--check", action="store_true", help="Verify files without downloading")
    cli.add_argument("--out", type=Path, help="Rebuild or inspect a separate pack directory")
    args = cli.parse_args()
    run(args.originals, args.out)
