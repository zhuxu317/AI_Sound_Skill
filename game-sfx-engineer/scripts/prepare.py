#!/usr/bin/env python3
"""Turn approved one-shots into an additional local pack. Does not contact any service."""
from argparse import ArgumentParser
from array import array
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import wave


def decode(path):
    if not path.is_file():
        raise ValueError(f"Missing input file: {path.name}")
    try:
        with wave.open(str(path), "rb") as w:
            rate, channels, n = w.getframerate(), w.getnchannels(), w.getnframes()
            if w.getsampwidth() != 2 or channels not in (1, 2) or not 8000 <= rate <= 96000:
                raise wave.Error()
            if n > rate * 15:
                raise ValueError(f"{path.name}: select a one-shot of up to 15 seconds")
            raw = w.readframes(n)
            if len(raw) != n * channels * 2:
                raise ValueError(f"{path.name}: incomplete WAV")
    except (wave.Error, EOFError):
        ff = shutil.which("ffmpeg")
        if not ff:
            raise ValueError(f"{path.name}: provide mono or stereo PCM16 WAV, or install FFmpeg")
        rate, channels = 44100, 1
        raw = subprocess.run([ff, "-v", "error", "-nostdin", "-protocol_whitelist", "file",
                              "-i", str(path.resolve()), "-vn", "-t", "15.1", "-ar", str(rate),
                              "-ac", "1", "-f", "s16le", "pipe:1"], check=True, stdout=subprocess.PIPE).stdout
        if len(raw) > rate * 15 * 2:
            raise ValueError(f"{path.name}: select a one-shot of up to 15 seconds")
    samples = array("h", raw)
    if sys.byteorder != "little":
        samples.byteswap()
    mono = list(samples) if channels == 1 else [(l + r) / 2 for l, r in zip(samples[::2], samples[1::2])]
    if not mono:
        raise ValueError(f"{path.name}: no audio")
    return rate, mono


def process(path, keep_attack, peak_db):
    rate, x = decode(path)
    dc = sum(x) / len(x)
    x = [v - dc for v in x]
    peak = max(map(abs, x))
    if peak < 8:
        raise ValueError(f"{path.name}: silent or too close to silence")
    # Relative thresholds keep a short pre-roll and a longer, quieter decay.
    start = 0 if keep_attack else max(0, next(i for i, v in enumerate(x) if abs(v) >= peak*.032) - round(rate*.003))
    trail = next(i for i, v in enumerate(reversed(x)) if abs(v) >= peak*.004)
    x = x[start:len(x)-max(0, trail-round(rate*.035))]
    fade_in = max(1, min(len(x)//8, round(rate*.0006)))
    fade_out = max(1, min(len(x)//5, round(rate*.012)))
    if len(x) < rate * .004:
        raise ValueError(f"{path.name}: clip is too short")
    scale = 32767 * 10**(peak_db / 20) / peak
    data = array("h", (round(v * scale * min(1, i/fade_in, (len(x)-1-i)/fade_out)) for i, v in enumerate(x)))
    if not any(data):
        raise ValueError(f"{path.name}: no audio remaining after fades")
    if sys.byteorder != "little":
        data.byteswap()
    return rate, data.tobytes()


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("event", help="New lowercase ID, e.g. cave_drop")
    cli.add_argument("files", type=Path, nargs="+")
    cli.add_argument("--out", type=Path, required=True, help="New or empty directory")
    cli.add_argument("--source", required=True, help="Public source URL or local provenance label")
    cli.add_argument("--author", required=True)
    cli.add_argument("--license", required=True, help="Verified license or rights description")
    cli.add_argument("--license-url", default="")
    cli.add_argument("--tags", nargs="*", default=[])
    cli.add_argument("--keep-attack", action="store_true", help="Preserve an intentional wind-up")
    cli.add_argument("--peak-db", type=float, default=-3.0, help="Sample peak ceiling in dBFS, default -3")
    a = cli.parse_args()
    if not re.fullmatch(r"[a-z][a-z0-9_-]*", a.event) or a.event == "constructor":
        cli.error("Use lowercase letters, digits, hyphens or underscores, starting with a letter")
    if not -40 <= a.peak_db <= 0:
        cli.error("--peak-db must be between -40 and 0")
    if any(not x.strip() for x in (a.source, a.author, a.license)):
        cli.error("Include source, author and rights information")
    if a.out.exists() and (not a.out.is_dir() or any(a.out.iterdir())):
        cli.error("Choose an empty output directory")
    clips = [process(f, a.keep_attack, a.peak_db) for f in a.files]
    if len(set(clips)) != len(clips):
        cli.error("Use different takes, or include a repeated clip just once")
    a.out.mkdir(parents=True, exist_ok=True)
    names = []
    for i, (rate, data) in enumerate(clips, 1):
        name = f"{a.event}-{i:02d}.wav"
        names.append(name)
        with wave.open(str(a.out / name), "wb") as w:
            w.setparams((1, 2, rate, 0, "NONE", "NONE"))
            w.writeframes(data)
    sid = "local-" + a.event
    src = dict(title=a.event, url=a.source, author=a.author, license=a.license, license_url=a.license_url,
               changes=f"Mono, trimmed, faded and peak-limited to {a.peak_db:g} dBFS. PCM16 WAV.")
    event = dict(tags=[a.event, *a.tags], gain=.7, pitch=.022, priority=2, voices=4, cooldown=.04,
                 files=names, originals=[f.name for f in a.files], sources=[sid])
    pack = {"sources": {sid: src}, "events": {a.event: event}}
    (a.out / "pack.json").write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{a.out / 'pack.json'} · {len(names)} takes")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, wave.Error) as e:
        sys.exit(f"prepare: {e}")
