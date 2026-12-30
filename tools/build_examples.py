"""Build the offline demos with the same CLI used in game projects."""
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
if __package__:
    from .build_packs import write_zip
else:
    from build_packs import write_zip

ROOT = Path(__file__).resolve().parents[1]
SFX = ROOT / "game-sfx-engineer/scripts/sfx.py"


def build(src, dest, mode, events, *options):
    subprocess.run([sys.executable, str(SFX), "build", *events.split(), *options, "--mode", mode,
                    "--template", f"tools/templates/{src}.html.in", "--out", f"examples/{dest}.html", "--force"],
                   cwd=ROOT, check=True)


def entry(filename, target, title, web_target=None):
    # Keep old bookmarks useful without exposing build inputs as broken demos.
    label = f"Game SFX Skill · {title}" if web_target else f"{title} · SFX LAB"
    redirect = "location.replace(document.querySelector('a').href)"
    if web_target:
        redirect = f"""
const entry = location.protocol === 'file:' ? '{target}' : '{web_target}';
location.replace(entry + location.search + location.hash);
"""
    html = f"""<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{label}</title>
<style>
body{{font:16px/1.6 system-ui,sans-serif;margin:12vh auto;width:min(86%,540px);background:#f4f4ef;color:#252820}}
a{{display:inline-block;background:#252820;color:white;padding:12px 22px;border-radius:10px;text-decoration:none}}
</style>
<h1>{title}</h1>
<a href="{target}">打开{title} →</a>
<p>请先解压完整试听包，并保留各个网页的相对位置。</p>
<script>{redirect}</script>
</html>
"""
    (ROOT / filename).write_text(html, encoding="utf-8")


def listening_pack():
    """Self-contained demos with friendly names, independent of the large packs."""
    names = {"library.html": "01 打开音效库.html", "listen.html": "02 三种音源对比.html",
             "drop.html": "03 落球实验.html", "field.html": "04 连续实录对比.html",
             "../packs/held/index.html": "05 按住试听.html",
             "../packs/rooms/index.html": "06 换个空间.html",
             "../packs/foley/steps.html": "07 八种地面.html"}
    out = ROOT / "dist/game-sfx-skill-listen.zip"
    pages = {}
    for filename, title in names.items():
        page = (ROOT / "examples" / filename).read_text(encoding="utf-8")
        page = page.replace('<a href="packs.html" id="extras">全库搜索</a>', '')
        page = page.replace('<a href="window.html">开关窗试听</a>', '')
        for src, dest in names.items():
            page = page.replace(f'href="{src}"', f'href="{dest}"')
            page = page.replace(f"'{src}'", f"'{dest}'")
        pages[title] = page
    write_zip(out, pages)


def room_demo():
    build("rooms", "../packs/rooms/index", "sample", "wood step_concrete glass door_open", "--variants", "1")
    page = ROOT/"packs/rooms/index.html"
    with TemporaryDirectory() as tmp:
        js = Path(tmp)/"rooms.js"
        subprocess.run([sys.executable, "-B", "packs/rooms/bundle.py", "--out", js], cwd=ROOT, check=True)
        text = page.read_text(encoding="utf-8")
        script = js.read_text(encoding="utf-8")
        if text.count("<!--ROOM_BUNDLE-->") != 1 or "</script" in script.lower():
            raise ValueError("Check room demo template")
        page.write_text(text.replace("<!--ROOM_BUNDLE-->", "<script>\n"+script+"</script>"), encoding="utf-8")


if __name__ == "__main__":
    build("lab", "listen", "both", "shot metal swing step ui pickup water")
    build("drop", "drop", "sample", "wood glass stone metal soft")
    build("library", "library", "sample", "all")
    build("held", "../packs/held/index", "sample", "@held", "--pack", "packs/held/pack.json")
    steps = ["foley_"+surface+"_"+gait for surface in
             ("grass","wood","gravel","rock","leaves","tile","snow","hard_snow")
             for gait in ("walk","run")]
    for surface in ("grass","sand","dirt","metal","hard_snow","pebble","frost","wet_gravel"):
        steps.append("foley_catrun" if surface == "metal" else f"foley_{surface}_run")
        steps.append(f"foley_{surface}_jump")
        steps.append("foley_snow_land" if surface == "hard_snow" else f"foley_{surface}_land")
    steps.extend(["foley_pool_land", "foley_mud_land"])
    build("steps", "../packs/foley/steps", "sample", " ".join(steps), "--pack", "packs/foley/pack.json")
    room_demo()
    workshop = ROOT / "game-sfx-engineer/optional/workshop/pack.json"
    if workshop.is_file():
        build("library", "workshop", "sample", "@workshop", "--pack", str(workshop))
    entry("index.html", "examples/library.html", "游戏音效库", web_target="examples/showreel.html")
    entry("examples/library.template.html", "library.html", "游戏音效库")
    entry("examples/lab.template.html", "listen.html", "三种音源对比")
    entry("examples/drop.template.html", "drop.html", "落球实验")
    subprocess.run([sys.executable, str(ROOT / "tools/build_packs.py")], cwd=ROOT, check=True)
    listening_pack()
