#!/usr/bin/env python3
"""Extract a short stereo excerpt from a permitted local video, with a source record.

The caller verifies the audio rights before use. No network input or license inference.
"""
from argparse import ArgumentParser
from array import array
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import wave

RATE = 48000


def digest(path):
    h = sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def export(a):
    if not a.input.is_file():
        raise ValueError("Expected a local video")
    if not re.fullmatch("[a-z][a-z0-9_-]*", a.name):
        raise ValueError("Use a lowercase name with no path or extension")
    if not all(x.strip() for x in [a.author, a.source, a.license, a.license_url, a.rights_note]):
        raise ValueError("Document the author, source, license and evidence covering the audio")
    if not (0 <= a.stream and math.isfinite(a.start) and a.start >= 0 and .2 <= a.duration <= 60
            and -50 <= a.gain_db <= 50 and 0 <= a.highpass <= 2000):
        raise ValueError("Check the stream, time, high-pass and gain values")
    ff = shutil.which(a.ffmpeg)
    if not ff:
        raise ValueError("FFmpeg is required for video input")
    begin = round(RATE * a.start)
    length = round(RATE * a.duration)
    filters = [f"aresample={RATE}", f"atrim=start_sample={begin}:end_sample={begin+length}", "asetpts=PTS-STARTPTS"]
    if a.highpass:
        filters.append(f"highpass=f={a.highpass}:p=2")
    filters += ["afade=t=in:ss=0:ns=1920:curve=hsin",
                f"afade=t=out:ss={length-4800}:ns=4800:curve=hsin", f"volume={a.gain_db:g}dB"]
    output, record = a.out / (a.name+".wav"), a.out / (a.name+".json")
    if output.exists() or record.exists():
        raise ValueError("Choose an unused output name")
    with TemporaryDirectory() as tmp:
        rendered = Path(tmp) / "excerpt.wav"
        subprocess.run([ff, "-nostdin", "-v", "error", "-protocol_whitelist", "file", "-i", str(a.input.resolve()),
                        "-map", f"0:a:{a.stream}", "-vn", "-af", ",".join(filters),
                        "-ar", str(RATE), "-ac", "2", "-c:a", "pcm_s16le", "-map_metadata", "-1",
                        "-fflags", "+bitexact", str(rendered)], check=True)
        with wave.open(str(rendered), "rb") as reader:
            if reader.getnframes() != length:
                raise ValueError("Excerpt extends past the decoded audio")
            samples = array("h", reader.readframes(length))
            if sys.byteorder != "little":
                samples.byteswap()
        peak = max(map(abs, samples), default=0)
        if peak >= 32767:
            raise ValueError("Full-scale samples detected. Reduce --gain-db")
        if peak < 8:
            raise ValueError("No useful signal. Check the audio stream and time range")
        version = subprocess.check_output([ff, "-version"], text=True).splitlines()[0].split(" Copyright")[0]
        metadata = dict(author=a.author, source=a.source, license=a.license, license_url=a.license_url,
                        rights_note=a.rights_note, original_sha256=digest(a.input), audio_stream=a.stream,
                        start_seconds=begin/RATE, duration_seconds=length/RATE, processing=filters,
                        decoder=version, output=output.name, format="PCM16 stereo 48000 Hz",
                        output_sha256=digest(rendered), sample_peak_dbfs=round(20*math.log10(peak/32768),2))
        a.out.mkdir(parents=True, exist_ok=True)
        with output.open("xb") as f:
            f.write(rendered.read_bytes())
        with record.open("x", encoding="utf-8") as f:
            f.write(json.dumps(metadata, ensure_ascii=False, indent=2)+"\n")
    print(f"{output} + {record.name}")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("input", type=Path)
    cli.add_argument("--out", type=Path, required=True)
    cli.add_argument("--name", required=True)
    cli.add_argument("--start", required=True, type=float, help="Seconds from the start of the audio stream")
    cli.add_argument("--duration", required=True, type=float, help="Seconds, 0.2 to 60")
    cli.add_argument("--stream", type=int, default=0, help="Zero-based audio stream index")
    cli.add_argument("--gain-db", type=float, default=0)
    cli.add_argument("--highpass", type=int, default=0, help="High-pass cutoff in Hz, 0 disables")
    cli.add_argument("--source", required=True, help="Specific source page or authorized local source reference")
    cli.add_argument("--author", required=True)
    cli.add_argument("--license", required=True)
    cli.add_argument("--license-url", required=True)
    cli.add_argument("--rights-note", required=True, help="Evidence that rights cover audio and intended distribution")
    cli.add_argument("--ffmpeg", default="ffmpeg")
    try:
        export(cli.parse_args())
    except (OSError, EOFError, ValueError, wave.Error, subprocess.CalledProcessError) as e:
        sys.exit(f"video_clip: {e}")
