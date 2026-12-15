"""Build the offline demos with the same CLI used in game projects."""
from pathlib import Path
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
SFX = ROOT / "game-sfx-engineer/scripts/sfx.py"


def build(src, dest, mode, events, *options):
    subprocess.run([sys.executable, str(SFX), "build", *events.split(), *options, "--mode", mode,
                    "--template", f"tools/templates/{src}.html.in", "--out", f"examples/{dest}.html", "--force"],
                   cwd=ROOT, check=True)


def entry(filename, target, title):
    # Keep old bookmarks useful without exposing build inputs as broken demos.
    html = f"""<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · SFX LAB</title>
<style>
body{{font:16px/1.6 system-ui,sans-serif;margin:12vh auto;width:min(86%,540px);background:#f4f4ef;color:#252820}}
a{{display:inline-block;background:#252820;color:white;padding:12px 22px;border-radius:10px;text-decoration:none}}
</style>
<h1>{title}</h1>
<a href="{target}">打开{title} →</a>
<p>请先解压完整试听包，并保留各个网页的相对位置。</p>
<script>location.replace(document.querySelector('a').href)</script>
</html>
"""
    (ROOT / filename).write_text(html, encoding="utf-8")


def listening_pack():
    """Self-contained demos with friendly names, independent of the large packs."""
    names = {"library.html": "01 打开音效库.html", "listen.html": "02 三种音源对比.html",
             "drop.html": "03 落球实验.html", "field.html": "04 连续实录对比.html"}
    out = ROOT / "dist/AI_Sound_Skill-listen.zip"
    out.parent.mkdir(exist_ok=True)
    with ZipFile(out, "w", ZIP_DEFLATED) as archive:
        for filename, title in names.items():
            page = (ROOT / "examples" / filename).read_text(encoding="utf-8")
            page = page.replace('<a href="packs.html" id="extras">扩展素材库</a>', '')
            for src, dest in names.items():
                page = page.replace(f'href="{src}"', f'href="{dest}"')
                page = page.replace(f"'{src}'", f"'{dest}'")
            archive.writestr(title, page)
    print(out.name)


if __name__ == "__main__":
    build("lab", "listen", "both", "shot metal swing step ui pickup water")
    build("drop", "drop", "sample", "wood glass stone metal soft")
    build("library", "library", "sample", "all")
    workshop = ROOT / "game-sfx-engineer/optional/workshop/pack.json"
    if workshop.is_file():
        build("library", "workshop", "sample", "@workshop", "--pack", str(workshop))
    entry("index.html", "examples/library.html", "游戏音效库")
    entry("examples/library.template.html", "library.html", "游戏音效库")
    entry("examples/lab.template.html", "listen.html", "三种音源对比")
    entry("examples/drop.template.html", "drop.html", "落球实验")
    subprocess.run([sys.executable, str(ROOT / "tools/build_packs.py")], cwd=ROOT, check=True)
    listening_pack()
