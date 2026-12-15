"""Behavioural checks for all bundled takes, provenance and game exports."""
from array import array
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
import wave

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
                self.assertGreaterEqual(len(event["files"]), 3)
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
        self.assertEqual((count, len(seen)), (13, 48))

    def test_filtered_export(self):
        self.assertIn("metal", run(CLI, "search", "刀剑"))
        self.assertNotIn("shot", run(CLI, "search", "木头"))
        js = self.folder / "game.js"
        run(CLI, "build", "metal", "--variants", 2, "--out", js)
        text = js.read_text()
        self.assertIn("Tinysized", text)
        self.assertNotIn("Kenney", text)
        self.assertEqual(text.count('"pcm":'), 2)
        run(CLI, "build", "step", "--out", js, fails=True)
        self.assertEqual(text, js.read_text())
        run(CLI, "build", "all", "--wav", "--out", self.folder / "wav")
        self.assertEqual(len(list((self.folder/"wav").glob("*.wav"))), 48)
        run(CLI, "build", "metal", "--wav", "--out", self.folder / "wav", fails=True)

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

    def test_demo_sources_match_bundles(self):
        for tpl, page, mode, ids in [
            ("lab", "listen", "both", "shot metal swing step ui pickup water"),
            ("drop", "drop", "sample", "wood glass stone metal soft"),
            ("library", "library", "sample", "all")
        ]:
            out = self.folder / f"{page}.html"
            run(CLI, "build", *ids.split(), "--mode", mode, "--template",
                ROOT / f"examples/{tpl}.template.html", "--out", out)
            self.assertEqual(out.read_text(), (ROOT / f"examples/{page}.html").read_text())


if __name__ == "__main__":
    unittest.main()
