#!/usr/bin/env python3
"""Search, validate and package short local game sounds. Python 3.9+, no network."""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
import wave

ASSETS = Path(__file__).resolve().parents[1] / "assets"
SYNTH = ("shot", "metal", "swing", "step", "ui", "boom", "pickup", "water")
# Relative DSP trims from a frequency-weighted energy comparison of four takes.
TRIM = dict(shot=.99, metal=1.19, swing=.79, step=.93, ui=.87, pickup=.58, water=.36)
GROUPS = {"steps": "脚步", "impact": "动作碰撞", "room": "场景互动", "loot": "物品拾取",
          "fantasy": "奇幻", "space": "科幻", "table": "桌游", "interface": "界面", "arcade": "街机",
          "workshop": "铁匠铺", "field": "连续实录", "foley": "动作拟音",
          "motion": "机械生活", "held": "持续动作", "fauna": "动物鸣叫", "arcana": "奇幻界面",
          "piano": "钢琴力度", "sports": "体育实录"}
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
            if "take_sources" in event:
                ids = event["take_sources"]
                validate(isinstance(ids, list) and len(ids) == len(files)
                         and set(ids) == set(event["sources"]), f"{key}: check per-take credits")
            for field, (low, high) in FIELDS.items():
                value = event[field]
                validate(type(value) in (int, float) and low <= value <= high, f"{key}: invalid {field}")
            validate(type(event["voices"]) is int, f"{key}: voices must be an integer")
            if "sustain" in event:
                points = event["sustain"]
                validate(isinstance(points, dict) and all(
                    type(points.get(k)) in (int, float) for k in ("loopStart", "loopEnd", "tailStart", "fade"))
                    and 0 <= points["loopStart"] < points["loopEnd"] <= points["tailStart"]
                    and 0 < points["fade"] and points["tailStart"] + points["fade"] < 15,
                    f"{key}: invalid sustain points")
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
    keys = []
    for token in args.events:
        if token.startswith("@"):
            group = token[1:]
            members = [k for k, e in events.items() if e.get("group") == group]
            validate(members, f"Unknown group {token}. Run search --groups.")
            keys.extend(members)
        elif token == "all":
            keys.extend(SYNTH if args.mode != "sample" else events)
        else:
            keys.append(token)
    keys = list(dict.fromkeys(keys))
    chosen, credits, audio = {}, {}, {}
    for key in keys:
        synth_only = args.mode == "synth"
        validate(key in events, f"Unknown event {key!r}. Use search.")
        validate(args.mode == "sample" or key in SYNTH, f"No synth recipe for {key}. Use --mode sample.")
        event = events[key]
        item = {k: event[k] for k in FIELDS}
        item["tags"] = event["tags"]
        item["label"] = event.get("label", key)
        item["group"] = event.get("group", "custom")
        if args.mode != "sample":
            item["synthGain"] = TRIM.get(key, 1)
        item["sources"] = [] if synth_only else event["sources"]
        item["originals"] = [] if synth_only else event["originals"][:args.variants]
        if not synth_only and "take_sources" in event:
            # Different takes can come from different releases. A mixed clip
            # without a per-take map keeps the full list of contributing sources.
            item["take_sources"] = event["take_sources"][:args.variants]
            item["sources"] = list(dict.fromkeys(item["take_sources"]))
        for sid in item["sources"]:
            credits[sid] = sources[sid]
        clips = [] if synth_only else event["files"][:args.variants]
        audio[key] = [read_clip(roots[key], f) for f in clips]
        if clips and "sustain" in event:
            points = event["sustain"]
            validate(all(points["tailStart"] + points["fade"] < len(raw) / (2 * rate)
                         for rate, raw in audio[key]), f"{key}: missing recorded ending")
            item["sustain"] = points
        chosen[key] = item
    groups = {e["group"] for e in chosen.values()}
    return {"sources": credits, "events": chosen,
            "groups": {g: name for g, name in GROUPS.items() if g in groups}}, audio


def bundle(args):
    bank, audio = select(args)
    for key, item in bank["events"].items():
        item["clips"] = [{"rate": rate, "pcm": base64.b64encode(pcm).decode("ascii")}
                         for rate, pcm in audio[key]]
    license_text = (ASSETS.parent / "LICENSE").read_text(encoding="utf-8").strip()
    parts = [f"/*! Engine code\n{license_text}\n*/",
             "// Game SFX Engineer. Audio terms and credits: GameSFXBank.sources.",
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


def pack_path(name, manifest, root=None):
    if root is not None:
        return root / name / manifest
    local = ASSETS.parent / "optional" / name / manifest
    project = ASSETS.parents[1] / "packs" / name / manifest
    return local if local.is_file() else project


def ambience(args):
    tracks = {}
    for name in ("nature", "city"):
        path = pack_path(name, "ambience.json", args.root)
        if not path.is_file():
            continue
        for item in json.loads(path.read_text(encoding="utf-8"))["tracks"]:
            validate(item['id'] not in tracks, f"Duplicate ambience ID: {item['id']}")
            tracks[item['id']] = (path.parent, item)
    validate(tracks, "Install nature or city under optional/ or pass --root <packs-dir>")
    hits = []
    for _, item in tracks.values():
        info = f"{item['id']}  {item['label']}  {item['duration']} s  " + (
            "loop" if item["loop"] else "once") + f"  ·  {item['author']}"
        terms = " ".join([info, item['file'], item.get("section", ""), *item.get("tags", [])]).casefold()
        if all(word.casefold() in terms for word in args.terms):
            print(info)
            hits.append(item)
    validate(hits, "No matching ambience.")
    if not args.out:
        return
    files = []
    for item in hits:
        folder = tracks[item['id']][0].resolve()
        file = (folder / item["file"]).resolve()
        validate(file.is_relative_to(folder) and file.suffix.lower() in
                 {".mp3",".flac",".ogg",".wav",".m4a"}, "Invalid ambience path")
        validate(sha256(file.read_bytes()).hexdigest() == item['sha256'], f"Changed file {file.name}")
        files.append(file)
    validate(len({p.name for p in files}) == len(files), "Duplicate file names")
    args.out.mkdir(parents=True, exist_ok=True)
    validate(not any(args.out.iterdir()), "Choose an empty destination")
    for item, file in zip(hits, files):
        (args.out / file.name).write_bytes(file.read_bytes())
        item['file'] = file.name
    (args.out / 'ambience.json').write_text(json.dumps({"tracks": hits},ensure_ascii=False,indent=2)
                                              + "\n",encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    search = sub.add_parser("search", help="Search tags or list all events")
    search.add_argument("terms", nargs="*")
    search.add_argument("--groups", action="store_true", help="Summarize built-in categories")
    amb = sub.add_parser("ambience", help="Search or export the separately installed long recordings")
    amb.add_argument("terms", nargs="*")
    amb.add_argument("--out", type=Path, help="Copy matched files and credits into an empty folder")
    amb.add_argument("--root", type=Path, help="Folder containing nature/ or city/ with ambience.json")
    pack = sub.add_parser("build", help="Make a standalone JS bank, HTML or WAV folder")
    for command in (search, pack):
        command.add_argument("--pack", action="append", default=[], type=Path, help="Additional local pack.json")
        command.add_argument("--extras", action="store_true", help="Include all installed optional action packs")
    pack.add_argument("events", nargs="+", help="IDs, @groups, or all")
    pack.add_argument("--out", required=True, type=Path)
    pack.add_argument("--template", type=Path, help=f"HTML containing {MARK}")
    pack.add_argument("--mode", choices=("sample", "synth", "both"), default="sample")
    pack.add_argument("--wav", action="store_true", help="Export a WAV folder with provenance")
    pack.add_argument("--variants", type=int, help="Maximum number of recorded takes per event")
    pack.add_argument("--force", action="store_true", help="Replace an existing JS or built HTML file")
    args = parser.parse_args()
    if args.action == "ambience":
        return ambience(args)
    if args.extras:
        for name in ("field", "foley", "motion", "held", "fauna", "arcana", "piano", "sports"):
            p = pack_path(name, "pack.json")
            if p.is_file() and p.resolve() not in [f.resolve() for f in args.pack]:
                args.pack.append(p)
    if args.action == "search":
        sources, events, _ = read_pack(args.pack)
        if args.groups:
            for group, label in GROUPS.items():
                members = [e for e in events.values() if e.get("group") == group]
                if not members:
                    continue
                print(f"@{group:<12} {label}  {len(members)} events / {sum(len(e['files']) for e in members)} WAV")
            return
        results = 0
        for key, item in sorted(events.items()):
            tags = " ".join(item["tags"])
            authors = ", ".join(dict.fromkeys(sources[s]["author"] for s in item["sources"]))
            group = item.get("group", "custom")
            label = item.get("label", key)
            text = " ".join([key, tags, authors, label, GROUPS.get(group,group), *item['files']]).casefold()
            if all((t[1:] == group if t.startswith("@") else t.casefold() in text) for t in args.terms):
                results += 1
                kind = "+DSP" if key in SYNTH else "    "
                print(f"{key:<15} {len(item['files'])} WAV {kind}  {label} @{group}  {tags}  ·  {authors}")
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
