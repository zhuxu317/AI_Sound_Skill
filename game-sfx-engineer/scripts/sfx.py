#!/usr/bin/env python3
"""Search, validate and package short local game sounds. Python 3.9+, no network."""
import argparse
import base64
import json
from pathlib import Path
import re
import sys
import wave

ASSETS = Path(__file__).resolve().parents[1] / "assets"
SYNTH = ("shot", "metal", "swing", "step", "ui", "boom", "pickup", "water")
# Relative DSP trims from a frequency-weighted energy comparison of four takes.
TRIM = dict(shot=.99, metal=1.19, swing=.79, step=.93, ui=.87, pickup=.58, water=.36)
FIELDS = {"gain": (0, 1.5), "pitch": (0, .3), "voices": (1, 32),
          "cooldown": (0, 2), "priority": (0, 100)}
MARK = "<!--SFX_BUNDLE-->"


def validate(test, message):
    if not test:
        raise ValueError(message)


def read_pack(extra=()):
    sources, events, roots = {}, {}, {}
    for path in [*sorted(ASSETS.glob("*/pack.json")), *extra]:
        pack = json.loads(path.read_text(encoding="utf-8"))
        for key, src in pack["sources"].items():
            validate(key not in sources or sources[key] == src, f"Conflicting source {key}")
            for field in ("title", "author", "url", "license", "changes"):
                validate(str(src.get(field, "")).strip(), f"{key}: missing {field}")
            sources[key] = src
        for key, event in pack["events"].items():
            validate(re.fullmatch(r"[a-z][a-z0-9_-]*", key) and key != "constructor", f"Invalid ID: {key}")
            validate(key not in events, f"Duplicate event: {key}")
            files = event["files"]
            validate(isinstance(files, list) and files and len(set(files)) == len(files),
                     f"{key}: no files or duplicate filenames")
            validate(len(files) == len(event["originals"]), f"{key}: expected one provenance entry per clip")
            validate(event["sources"] and set(event["sources"]) <= pack["sources"].keys(),
                     f"{key}: missing provenance")
            for field, (low, high) in FIELDS.items():
                value = event[field]
                validate(type(value) in (int, float) and low <= value <= high, f"{key}: invalid {field}")
            validate(type(event["voices"]) is int, f"{key}: voices must be an integer")
            roots[key] = path.resolve().parent
            events[key] = event
    return sources, events, roots


def read_clip(root, name):
    path = (root / name).resolve()
    validate(path.is_relative_to(root) and path.suffix.lower() == ".wav", f"Invalid pack path: {name}")
    with wave.open(str(path), "rb") as w:
        rate, length = w.getframerate(), w.getnframes()
        validate(w.getnchannels() == 1 and w.getsampwidth() == 2 and 8000 <= rate <= 96000
                 and 0 < length <= 15 * rate, f"{name}: expected short mono PCM16 WAV, 8–96 kHz")
        raw = w.readframes(length)
        validate(len(raw) == length * 2 and any(raw), f"{name}: truncated or silent")
        return rate, raw


def serialize(data):
    # Safe even inside a classic inline script with arbitrary local credit strings.
    return json.dumps(data, ensure_ascii=True, allow_nan=False, separators=(",", ":")).replace("<", r"\u003c")


def select(args):
    sources, events, roots = read_pack(args.pack)
    keys = list(dict.fromkeys(args.events))
    if keys == ["all"]:
        keys = list(SYNTH) if args.mode != "sample" else list(events)
    chosen, credits, audio = {}, {}, {}
    for key in keys:
        synth_only = args.mode == "synth"
        validate(key in events, f"Unknown event {key!r}. Use search.")
        validate(args.mode == "sample" or key in SYNTH, f"No synth recipe for {key}. Use --mode sample.")
        event = events[key]
        item = {k: event[k] for k in FIELDS}
        item["tags"] = event["tags"]
        if args.mode != "sample":
            item["synthGain"] = TRIM.get(key, 1)
        item["sources"] = [] if synth_only else event["sources"]
        item["originals"] = [] if synth_only else event["originals"][:args.variants]
        for sid in item["sources"]:
            credits[sid] = sources[sid]
        clips = [] if synth_only else event["files"][:args.variants]
        audio[key] = [read_clip(roots[key], f) for f in clips]
        chosen[key] = item
    return {"sources": credits, "events": chosen}, audio


def bundle(args):
    bank, audio = select(args)
    for key, item in bank["events"].items():
        item["clips"] = [{"rate": rate, "pcm": base64.b64encode(pcm).decode("ascii")}
                         for rate, pcm in audio[key]]
    parts = ["// Game SFX Engineer. See GameSFXBank.sources for credits.",
             "globalThis.GameSFXBank=" + serialize(bank) + ";"]
    if args.mode != "sample":
        parts.append((ASSETS / "synth.js").read_text(encoding="utf-8"))
    parts.append((ASSETS / "player.js").read_text(encoding="utf-8"))
    js = "\n".join(parts) + "\n"
    validate("</script" not in js.lower(), "Unsafe script tag in bundle")
    if args.template:
        html = args.template.read_text(encoding="utf-8")
        validate(html.count(MARK) == 1, f"Expected exactly one {MARK}")
        validate(args.out.resolve() != args.template.resolve(), "Keep the template separate from the output")
        return html.replace(MARK, "<script>\n" + js + "</script>")
    return js


def build(args):
    out = args.out
    if args.wav:
        validate(args.mode == "sample" and not args.template, "--wav exports sample mode without a template")
        bank, audio = select(args)
        out.mkdir(parents=True, exist_ok=True)
        validate(not any(out.iterdir()), "Choose an empty output directory for WAV export")
        for key, item in bank["events"].items():
            item["files"] = []
            for i, (rate, raw) in enumerate(audio[key], 1):
                name = f"{key}-{i:02d}.wav"
                item["files"].append(name)
                with wave.open(str(out / name), "wb") as w:
                    w.setparams((1, 2, rate, 0, "NONE", "NONE"))
                    w.writeframes(raw)
        (out / "pack.json").write_text(json.dumps(bank, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{out} · {sum(map(len, audio.values()))} WAV + pack.json")
    else:
        data = bundle(args)
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open("w" if args.force else "x", encoding="utf-8") as dst:
            dst.write(data)
        print(f"{out} · {out.stat().st_size:,} bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    search = sub.add_parser("search", help="Search tags or list all events")
    search.add_argument("terms", nargs="*")
    pack = sub.add_parser("build", help="Make a standalone JS bank, HTML or WAV folder")
    for command in (search, pack):
        command.add_argument("--pack", action="append", default=[], type=Path, help="Additional local pack.json")
    pack.add_argument("events", nargs="+", help="One or more IDs, or all")
    pack.add_argument("--out", required=True, type=Path)
    pack.add_argument("--template", type=Path, help=f"HTML containing {MARK}")
    pack.add_argument("--mode", choices=("sample", "synth", "both"), default="sample")
    pack.add_argument("--wav", action="store_true", help="Export a WAV folder with provenance")
    pack.add_argument("--variants", type=int, help="Maximum number of recorded takes per event")
    pack.add_argument("--force", action="store_true", help="Replace an existing JS or built HTML file")
    args = parser.parse_args()
    if args.action == "search":
        sources, events, _ = read_pack(args.pack)
        results = 0
        for key, item in sorted(events.items()):
            tags = " ".join(item["tags"])
            authors = ", ".join(sources[s]["author"] for s in item["sources"])
            if all(t.casefold() in f"{key} {tags} {authors}".casefold() for t in args.terms):
                results += 1
                kind = "+DSP" if key in SYNTH else "    "
                print(f"{key:<15} {len(item['files'])} WAV {kind}  {tags}  ·  {authors}")
        if not results:
            print("No matching events.", file=sys.stderr)
        return
    validate(args.variants is None or args.variants > 0, "--variants must be positive")
    build(args)


if __name__ == "__main__":
    try:
        main()
    except (OSError, KeyError, ValueError, TypeError, wave.Error, EOFError) as err:
        sys.exit(f"sfx: {err}")
