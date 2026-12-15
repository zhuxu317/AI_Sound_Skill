"""Build the offline demos with the same CLI used in game projects."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SFX = ROOT / "game-sfx-engineer/scripts/sfx.py"


def build(src, dest, mode, events, *options):
    subprocess.run([sys.executable, str(SFX), "build", *events.split(), *options, "--mode", mode,
                    "--template", f"examples/{src}.template.html", "--out", f"examples/{dest}.html", "--force"],
                   cwd=ROOT, check=True)


if __name__ == "__main__":
    build("lab", "listen", "both", "shot metal swing step ui pickup water")
    build("drop", "drop", "sample", "wood glass stone metal soft")
    build("library", "library", "sample", "all")
    workshop = ROOT / "game-sfx-engineer/optional/workshop/pack.json"
    if workshop.is_file():
        build("library", "workshop", "sample", "@workshop", "--pack", str(workshop))
