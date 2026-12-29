"""Behavioural checks for all bundled takes, provenance and game exports."""
from array import array
from hashlib import sha256
import json
import shutil
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
import wave
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "game-sfx-engineer"
CLI = SKILL / "scripts/sfx.py"
PREP = SKILL / "scripts/prepare.py"


def run(*args, fails=False):
    p = subprocess.run([sys.executable, *map(str, args)], capture_output=True, text=True)
    if (p.returncode != 0) != fails:
        raise AssertionError(f"{args}: {p.returncode} {p.stdout} {p.stderr}")
    return p.stderr if fails else p.stdout


class Kit(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.folder = Path(self.temp.name)

    def test_install_archive(self):
        run(ROOT / "tools/package_skill.py", "--out", self.folder)
        archive = self.folder / "game-sfx-engineer.zip"
        digest = sha256(archive.read_bytes()).hexdigest()
        self.assertEqual(archive.with_suffix(".zip.sha256").read_text().split(),
                         [digest, archive.name])
        with ZipFile(archive) as z:
            self.assertTrue(all(n.startswith("game-sfx-engineer/") and "/optional/" not in n
                                for n in z.namelist()))
            self.assertEqual(sum(n.endswith(".wav") for n in z.namelist()), 317)
            z.extractall(self.folder)
        installed = self.folder / "game-sfx-engineer"
        self.assertEqual((installed / "LICENSE").read_bytes(), (ROOT / "LICENSE").read_bytes())
        self.assertTrue((installed / "AUDIO.md").is_file())
        cli = installed / "scripts/sfx.py"
        self.assertEqual(run(cli, "search", "--groups"), run(CLI, "search", "--groups"))
        out = self.folder / "new.html"
        run(cli, "build", "all", "--template", ROOT / "tools/templates/library.html.in", "--out", out)
        self.assertEqual(out.read_bytes(), (ROOT / "examples/library.html").read_bytes())

    def test_recordings(self):
        seen = set()
        count = 0
        for pack in sorted((SKILL / "assets").glob("*/pack.json")):
            data = json.loads(pack.read_text(encoding="utf-8"))
            for src in data["sources"].values():
                self.assertEqual(src["license"], "CC0-1.0")
                self.assertTrue(src["url"].startswith("https://"))
                self.assertTrue(src["license_url"] and src["author"] and src["changes"])
            for key, event in data["events"].items():
                count += 1
                self.assertGreaterEqual(len(event["files"]), 2)
                self.assertTrue(event["group"] and event["label"])
                self.assertEqual(len(event["files"]), len(event["originals"]))
                for name in event["files"]:
                    with self.subTest(name=name), wave.open(str(pack.parent / name)) as wav:
                        self.assertEqual((wav.getnchannels(), wav.getsampwidth()), (1, 2))
                        rate = wav.getframerate()
                        raw = wav.readframes(wav.getnframes())
                        h = sha256(raw).hexdigest()
                        self.assertNotIn(h, seen)
                        seen.add(h)
                        x = array("h", raw)
                        if sys.byteorder != "little":
                            x.byteswap()
                        peak = max(map(abs, x))
                        self.assertGreater(peak, 4000)
                        self.assertLess(peak, 23300)
                        onset = next(i for i, v in enumerate(x) if abs(v) > .06 * peak)/rate
                        self.assertLess(onset, .022 if key == "swing" else .008)
                        self.assertLess(abs(x[-1]), 10)
        self.assertEqual((count, len(seen)), (87, 317))

    def test_filtered_export(self):
        self.assertIn("metal", run(CLI, "search", "刀剑"))
        self.assertNotIn("shot", run(CLI, "search", "木头"))
        js = self.folder / "game.js"
        run(CLI, "build", "metal", "--variants", 2, "--out", js)
        text = js.read_text()
        self.assertIn((ROOT/"LICENSE").read_text(), text)
        self.assertIn("Tinysized", text)
        self.assertNotIn("Kenney", text)
        self.assertEqual(text.count('"pcm":'), 2)
        run(CLI, "build", "step", "--out", js, fails=True)
        self.assertEqual(text, js.read_text())
        run(CLI, "build", "all", "--wav", "--out", self.folder / "wav")
        self.assertEqual(len(list((self.folder/"wav").glob("*.wav"))), 317)
        run(CLI, "build", "metal", "--wav", "--out", self.folder / "wav", fails=True)

    def test_group_export_and_source_filter(self):
        self.assertIn("@steps", run(CLI, "search", "--groups"))
        self.assertIn("step_carpet", run(CLI, "search", "@steps", "地毯"))
        out = self.folder / "surface"
        run(CLI, "build", "@steps", "step", "--wav", "--out", out)
        manifest = json.loads((out / "pack.json").read_text(encoding="utf-8"))
        self.assertEqual(len(manifest["events"]), 7)
        self.assertEqual(len(list(out.glob("*.wav"))), 32)
        self.assertEqual(manifest["groups"], {"steps": "脚步"})
        self.assertTrue(all(e["group"] == "steps" for e in manifest["events"].values()))
        self.assertEqual(set(manifest["sources"]), {"tinysized", "more-impact", "more-room"})
        run(CLI, "build", "@missing", "--out", self.folder / "x", fails=True)

    def test_separate_workshop_pack(self):
        pack = SKILL / "optional/workshop/pack.json"
        page = self.folder / "workshop.html"
        self.assertNotIn("@workshop", run(CLI, "search", "--groups"))
        run(CLI, "build", "@workshop", "--out", page, fails=True)
        if not pack.is_file():
            self.assertFalse((ROOT/"examples/workshop.html").exists())
            return
        run(CLI, "build", "@workshop", "--pack", pack, "--template",
            ROOT/"tools/templates/library.html.in", "--out", page)
        self.assertEqual(page.read_bytes(), (ROOT/"examples/workshop.html").read_bytes())
        kit = json.loads(pack.read_text(encoding="utf-8"))
        self.assertIn("COOL", kit["sources"]["oree-sow"]["license"])
        takes = set()
        for e in kit["events"].values():
            for f in e["files"]:
                with wave.open(str(pack.parent/f)) as w:
                    self.assertEqual((w.getframerate(),w.getnchannels(),w.getsampwidth()),(48000,1,2))
                    raw = w.readframes(w.getnframes())
                    takes.add(sha256(raw).digest())
        self.assertEqual((len(kit["events"]),len(takes)), (7,21))

    def test_low_size_and_failures(self):
        js = self.folder / "synth.js"
        run(CLI, "build", "all", "--mode", "synth", "--out", js)
        self.assertNotIn('"pcm":', js.read_text())
        self.assertLess(js.stat().st_size, 40000)
        run(CLI, "build", "wood", "--mode", "synth", "--out", js, "--force", fails=True)
        run(CLI, "build", "fake", "--out", js, "--force", fails=True)
        html = self.folder / "template.html"
        html.write_text("no marker")
        run(CLI, "build", "shot", "--template", html, "--out", js, "--force", fails=True)

    def test_custom_pack_and_safe_inline(self):
        src = self.folder / "external.wav"
        with wave.open(str(src), "wb") as w:
            w.setparams((2, 2, 32000, 0, "NONE", "NONE"))
            w.writeframes(bytes(12800) + b"\x00\x40\x00\x20\x00\xc0\x00\xe0"*400 + bytes(12800))
        out = self.folder / "pack"
        args = ["door", src, "--source", "studio", "--author", "A</script>B",
                "--license", "owned", "--out", out]
        run(PREP, *args)
        run(PREP, *args, fails=True)
        with wave.open(str(out / "door-01.wav")) as w:
            self.assertLess(w.getnframes(), 2300)
            self.assertEqual(w.getnchannels(), 1)
        pack = out / "pack.json"
        html = self.folder / "game.html"
        tpl = self.folder / "tpl.html"
        tpl.write_text("<!--SFX_BUNDLE-->")
        run(CLI, "build", "door", "step", "--pack", pack, "--template", tpl, "--out", html)
        self.assertEqual(html.read_text().count("</script>"), 1)
        raw = json.loads(pack.read_text())
        raw["events"]["door"]["files"][0] = "../external.wav"
        pack.write_text(json.dumps(raw))
        self.assertIn("Invalid pack path", run(CLI, "build", "door", "--pack", pack,
                                               "--out", self.folder / "x.js", fails=True))

    def test_video_provenance(self):
        clips = ROOT / "research/video-demo"
        records = list(clips.glob("*.json"))
        lengths = {"mission-creek-gulls-waves": 4, "darke-lake-wind": 4, "albany_birdsong": 16}
        self.assertEqual({p.stem for p in records}, set(lengths))
        for p in records:
            source = json.loads(p.read_text())
            audio = clips/source["output"]
            self.assertEqual(sha256(audio.read_bytes()).hexdigest(), source["output_sha256"])
            self.assertEqual(len(source["original_sha256"]),64)
            self.assertTrue(source["rights_note"] and source["source"] and source["license_url"])
            with wave.open(str(audio)) as f:
                self.assertEqual(source["duration_seconds"],lengths[p.stem])
                self.assertEqual((f.getnchannels(),f.getframerate(),f.getnframes()),
                                 (2,48000,48000*lengths[p.stem]))

    @unittest.skipUnless(shutil.which("ffmpeg"), "Optional media conversion requires FFmpeg")
    def test_video_excerpt(self):
        # Generate an unambiguous local test video, no third-party media.
        src = self.folder/"fixture.mkv"
        subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","color=black:s=16x16:d=1",
                        "-f","lavfi","-i","sine=frequency=440:duration=1","-c:v","ffv1",
                        "-c:a","pcm_s16le",str(src)], check=True)
        args = [SKILL/"scripts/video_clip.py",src,"--out",self.folder,"--start",.25,
                "--author","fixture","--source","locally generated","--license","generated",
                "--license-url","local","--rights-note","local test tone"]
        run(*args,"--name","cut","--duration",.5)
        info=json.loads((self.folder/"cut.json").read_text())
        self.assertEqual(info["original_sha256"],sha256(src.read_bytes()).hexdigest())
        self.assertEqual(info["output_sha256"],sha256((self.folder/"cut.wav").read_bytes()).hexdigest())
        with wave.open(str(self.folder/"cut.wav")) as f:
            self.assertEqual(f.getnframes(),24000)
        run(*args,"--name","cut","--duration",.4,fails=True)
        run(*args,"--name","short","--duration",1,fails=True)
        run(*args,"--name","loud","--duration",.3,"--gain-db",40,fails=True)
        self.assertFalse((self.folder/"loud.wav").exists())
        self.assertFalse((self.folder/"short.wav").exists())

    def test_demo_sources_match_bundles(self):
        for tpl, page, mode, ids in [
            ("lab", "listen", "both", "shot metal swing step ui pickup water"),
            ("drop", "drop", "sample", "wood glass stone metal soft"),
            ("library", "library", "sample", "all")
        ]:
            out = self.folder / f"{page}.html"
            run(CLI, "build", *ids.split(), "--mode", mode, "--template",
                ROOT / f"tools/templates/{tpl}.html.in", "--out", out)
            self.assertEqual(out.read_text(), (ROOT / f"examples/{page}.html").read_text())


if __name__ == "__main__":
    unittest.main()
