"""Make an offline install ZIP from reviewed code and explicitly listed CC0 takes."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "game-sfx-engineer"
FILES = (
    "SKILL.md", "LICENSE", "AUDIO.md", "agents/openai.yaml",
    "references/sources.md", "references/web-audio.md",
    "assets/player.js", "assets/synth.js", "scripts/sfx.py",
    "scripts/prepare.py", "scripts/video_clip.py",
)
BANKS = ("core", "kenney", "expansion")


def core_files(skill):
    if (skill / "LICENSE").read_bytes() != (ROOT / "LICENSE").read_bytes():
        raise ValueError("Skill and project licenses differ")
    files = [skill / name for name in FILES]
    for bank in BANKS:
        manifest = skill / "assets" / bank / "pack.json"
        data = json.loads(manifest.read_text(encoding="utf-8"))
        sources = data["sources"]
        for key, source in sources.items():
            if (source.get("license") != "CC0-1.0" or
                    source.get("license_url") != "https://creativecommons.org/publicdomain/zero/1.0/" or
                    not all(source.get(k) for k in ("author", "url", "changes"))):
                raise ValueError(f"Review license and credits for {bank}/{key}")
        files.append(manifest)
        for key, event in data["events"].items():
            if (not event["sources"] or not set(event["sources"]) <= sources.keys()
                    or len(event["files"]) != len(event["originals"])):
                raise ValueError(f"Incomplete provenance for {key}")
            for name in event["files"]:
                if not re.fullmatch(r"[a-z][a-z0-9_-]*\.wav", name):
                    raise ValueError(f"Invalid clip name in {bank}: {name!r}")
                files.append(manifest.parent / name)
    if len(files) != len(set(files)):
        raise ValueError("Duplicate path in skill")
    for path in files:
        if not path.is_file() or path.resolve() != skill.resolve() / path.relative_to(skill):
            raise ValueError(f"Missing file or unexpected symlink: {path}")
    return sorted(files)


def package(dest):
    files = core_files(SKILL)
    dest.mkdir(exist_ok=True, parents=True)
    target = dest / (SKILL.name + ".zip")
    with ZipFile(target, "w") as archive:
        for path in files:
            entry = ZipInfo(path.relative_to(ROOT).as_posix())
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
    digest = sha256(target.read_bytes()).hexdigest()
    target.with_suffix(".zip.sha256").write_text(f"{digest}  {target.name}\n", encoding="ascii")
    print(f"{target} · {sum(p.suffix == '.wav' for p in files)} WAV · SHA256 {digest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "dist")
    package(parser.parse_args().out)
