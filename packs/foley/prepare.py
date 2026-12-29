#!/usr/bin/env python3
"""Rebuild selected foley takes from SHA-256-pinned CC0 archives. Offline by default."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
from urllib.request import urlopen
import wave
from zipfile import ZipFile

import numpy as np


HERE = Path(__file__).resolve().parent
RATE = 32000
CC0 = "https://creativecommons.org/publicdomain/zero/1.0/"
# Section name, short-term energy target (dB), playback gain, voices, cooldown, priority.
MIX = {
    "foot": ("步态", -19.5, .56, 4, .050, 2),
    "move": ("动作", -18.5, .61, 4, .046, 2),
    "metal": ("金属", -18, .62, 4, .039, 3),
    "wood": ("木材", -17, .68, 5, .034, 3),
    "hard": ("硬物", -17, .68, 5, .038, 3),
    "wet": ("泥水", -18.5, .60, 4, .046, 2),
}
FILTER = "highpass=f=35,treble=f=5500:g=-1.8"
CHANGES = ("Selected individual takes. FFmpeg float mono, 35 Hz high-pass, "
           "5.5 kHz treble shelf -1.8 dB, onset and tail trim, cosine fades, "
           "35/120 ms event-level matching with sample peaks at or below 0.70. PCM16 32 kHz.")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def load_archive(folder, spec, fetch):
    path = folder / spec["archive"]
    if not path.is_file() and not spec.get("download"):
        raise FileNotFoundError(f"Place {path.name} in {folder} from {spec['url']}")
    if not path.is_file() and fetch:
        # A new upload at the same URL needs a fresh license and audio review.
        with urlopen(spec["download"], timeout=90) as response:
            data = response.read(24 * 1024 * 1024)
        if digest(data) != spec["sha256"]:
            raise ValueError(f"Unrecognized download for {path.name}")
        folder.mkdir(exist_ok=True, parents=True)
        with path.open("xb") as f:
            f.write(data)
    sha = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            sha.update(chunk)
    if sha.hexdigest() != spec["sha256"]:
        raise ValueError(f"Archive changed: {path.name}. Review content and rights first.")
    return ZipFile(path)


def prepare_take(name, member, data, ffmpeg):
    fmt = {".ogg": "ogg", ".aif": "aiff", ".wav": "wav"}[Path(member).suffix.lower()]
    args = [ffmpeg, "-nostdin", "-v", "error", "-threads", "1", "-f", fmt,
            "-i", "pipe:0", "-map", "0:a:0", "-af", FILTER, "-ac", "1",
            "-ar", str(RATE), "-f", "f32le", "pipe:1"]
    decoded = subprocess.run(args, input=data, stdout=subprocess.PIPE, check=True).stdout
    x = np.frombuffer(decoded, dtype="<f4").astype(np.float64)
    peak = np.max(np.abs(x), initial=0.)
    if not np.isfinite(peak) or peak < 1e-5:
        raise ValueError(f"Bad source: {member}")
    # Keep 3 ms of lead-in. A slower release threshold keeps the ringing tail.
    start = max(0, int(np.flatnonzero(abs(x) >= .065 * peak)[0]) - round(.003 * RATE))
    stop = min(len(x), int(np.flatnonzero(abs(x) >= .004 * peak)[-1]) + round(.030 * RATE))
    x = x[start:stop]
    if not .035 * RATE <= len(x) <= 15 * RATE:
        raise ValueError(f"Check duration: {member}")
    attack = max(2, min(16, int(np.argmax(abs(x))) + 1))
    tail = min(len(x) // 5, round(.025 * RATE))
    x[:attack] *= np.sin(np.linspace(0, np.pi / 2, attack)) ** 2
    x[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail)) ** 2
    # A mild high-frequency emphasis in the meter only. Keep short attacks and
    # longer resonances audible at comparable levels without compressing either.
    meter = x + .33 * np.diff(x, prepend=0.)
    energy = np.cumsum(np.r_[0., meter * meter])

    def power(seconds):
        n = min(round(seconds * RATE), len(x))
        return np.max(energy[n:] - energy[:-n]) / n

    level = np.sqrt(.75 * power(.035) + .25 * power(.120))
    return x, level, (name, member, digest(data), start, stop, attack, tail)


def render(x, level, edit, target):
    gain = min(.70 / np.max(abs(x)), target / level)
    pcm = np.rint(x * gain * 32767).astype("<i2")
    v = abs(pcm.astype(np.int32))
    onset = int(np.flatnonzero(v > .06 * v.max())[0])
    if not (4000 < v.max() <= 22938 and onset < .008 * RATE and v[0] == v[-1] == 0):
        raise ValueError(f"Bad peak or edit boundary: {edit[0]}")
    with io.BytesIO() as buf:
        with wave.open(buf, "wb") as w:
            w.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            w.writeframes(pcm.tobytes())
        wav = buf.getvalue()
    audit = (*edit, f"{20 * np.log10(gain):.5f}", onset, int(v.max()), digest(wav))
    return wav, audit


def process_event(tasks, target_db, ffmpeg):
    takes = [prepare_take(*task, ffmpeg) for task in tasks]
    # When a high crest factor limits one take, lower its siblings as a group.
    ceiling = min(.70 * level / np.max(abs(x)) for x, level, _ in takes)
    target = min(10 ** (target_db / 20), ceiling * 10 ** (3 / 20))
    return [render(*take, target) for take in takes]


def write_audition(out, pack, clips):
    # Local file URLs cannot reliably fetch pack.json. Use a compact script
    # index instead and load the actual WAV only when its button is pressed.
    audio = {}
    for wav, edit in clips:
        with wave.open(io.BytesIO(wav)) as w:
            x = np.abs(np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float))
        edges = np.linspace(0, len(x), 97, dtype=int)
        peaks = np.maximum.reduceat(x, edges[:-1])
        bins = np.rint(255 * np.sqrt(peaks / x.max())).astype("u1")
        audio[edit[0]] = [edit[0], round(len(x) / RATE, 4), base64.b64encode(bins).decode()]
    sources = {k: {field: s[field] for field in ("author", "title", "url")}
               for k, s in pack["sources"].items()}
    tracks = []
    for key, event in pack["events"].items():
        files = event["files"]
        ids = event.get("take_sources")
        if ids is None and len(event["sources"]) == 1:
            ids = event["sources"] * len(files)
        if (not ids or len(ids) != len(files) or set(ids) != set(event["sources"])
                or not set(ids) <= sources.keys()):
            raise ValueError(f"Check per-take credits for {key}")
        tracks.append(dict(id=key, label=event["label"], tags=event["tags"],
                           clips=[[*audio[name], sid] for name, sid in zip(files, ids)]))
    index = json.dumps(tracks, ensure_ascii=False, separators=(",", ":"))
    credits = json.dumps(sources, ensure_ascii=False, separators=(",", ":"))
    (out / "tracks.js").write_text(f"const foleyTracks = {index};\nconst foleySources = {credits};\n",
                                   encoding="utf-8")
    if out.resolve() != HERE:
        (out / "listen.html").write_bytes((HERE / "listen.html").read_bytes())


def build(folder, out, ffmpeg, fetch):
    releases = json.loads((HERE / "archives.json").read_text(encoding="utf-8"))
    with (HERE / "takes.tsv").open(encoding="utf-8", newline="") as f:
        takes = list(csv.DictReader(f, delimiter="\t"))
    sources, events, jobs = {}, {}, []
    seen = set()
    with ThreadPoolExecutor(4) as pool:
        for sid, release in releases.items():
            if not sid.startswith("foley-"):
                raise ValueError(sid)
            sources[sid] = dict(release, license="CC0-1.0", license_url=CC0,
                                checked="2026-12-15", changes=CHANGES)
            with load_archive(folder, release, fetch) as z:
                for row in (r for r in takes if r["source"] == sid):
                    key = row["id"]
                    if key in events or not re.fullmatch("foley_[a-z0-9_]+", key):
                        raise ValueError(key)
                    section, target, gain, voices, cooldown, priority = MIX[row["section"]]
                    originals = row["files"].split("|")
                    names, tasks = [], []
                    for index, member in enumerate(originals, 1):
                        raw = z.read(member)
                        sha = digest(raw)
                        if sha in seen:
                            raise ValueError(f"Repeated source: {member}")
                        seen.add(sha)
                        name = f"{key}-{index:02}.wav"
                        names.append(name)
                        tasks.append((name, member, raw))
                    jobs.append(pool.submit(process_event, tasks, target, ffmpeg))
                    events[key] = dict(label=row["label"], group="foley",
                                       tags=[section, *row["tags"].split()], originals=originals,
                                       files=names, sources=[sid], gain=gain, pitch=0,
                                       voices=voices, cooldown=cooldown, priority=priority)
        clips = [clip for job in jobs for clip in job.result()]
    if len(events) != len(takes) or set(releases) != {r["source"] for r in takes}:
        raise ValueError("Source or selection mismatch")
    if len({audit[-1] for _, audit in clips}) != len(clips):
        raise ValueError("Duplicate rendered audio")
    out.mkdir(parents=True, exist_ok=True)
    for wav, audit in clips:
        (out / audit[0]).write_bytes(wav)
    with (out / "processing.tsv").open("w", encoding="utf-8", newline="") as f:
        log = csv.writer(f, delimiter="\t", lineterminator="\n")
        log.writerow(("file", "original", "original_sha256", "start", "stop",
                      "fade_in", "fade_out", "gain_db", "onset", "peak_i16", "wav_sha256"))
        log.writerows(row for _, row in clips)
    pack = {"sources": sources, "events": {r["id"]: events[r["id"]] for r in takes}}
    (out / "pack.json").write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n",
                                   encoding="utf-8")
    write_audition(out, pack, clips)
    print(f"{len(events)} events, {len(clips)} WAV, {sum(len(w) for w, _ in clips):,} bytes")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path, help="directory of original archives")
    cli.add_argument("--out", type=Path, default=HERE)
    cli.add_argument("--ffmpeg", default="ffmpeg")
    cli.add_argument("--fetch", action="store_true", help="download missing pinned CC0 archives")
    args = cli.parse_args()
    build(args.folder, args.out, args.ffmpeg, args.fetch)
