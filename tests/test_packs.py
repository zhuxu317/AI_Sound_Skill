"""Check optional local packs without importing any authoring dependencies."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
import wave

ROOT = Path(__file__).resolve().parents[1]
PACKS = ROOT / "packs"
CLI = ROOT / "game-sfx-engineer/scripts/sfx.py"


def run(*args):
    return subprocess.check_output([sys.executable,str(CLI),*map(str,args)],text=True)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


class Packs(unittest.TestCase):
    def test_short_bank_scope_and_duplicates(self):
        base = ROOT / "game-sfx-engineer/assets"
        seen = {}
        names = set()
        summary = run("search","--groups")
        extra = run("search","--extras","--groups")
        for manifest in [*base.glob("*/pack.json"), *PACKS.glob("*/pack.json")]:
            pack = read(manifest)
            if PACKS in manifest.parents:
                group = "@"+manifest.parent.name
                self.assertNotIn(group, summary)
                self.assertIn(group,extra)
            for source in pack["sources"].values():
                self.assertEqual(source["license"], "CC0-1.0")
                self.assertTrue(source["license_url"].startswith("https://creativecommons.org/publicdomain/zero/1.0"))
                self.assertTrue(source["changes"] and source["author"] and source["url"])
            for name,item in pack["events"].items():
                self.assertNotIn(name,names)
                names.add(name)
                self.assertEqual(len(item["files"]),len(item["originals"]))
                for clip in item["files"]:
                    path=manifest.parent / clip
                    with wave.open(str(path)) as w:
                        self.assertEqual((w.getnchannels(),w.getsampwidth()),(1,2))
                        raw=w.readframes(w.getnframes())
                        key=(w.getframerate(),hashlib.sha256(raw).hexdigest())
                        self.assertNotIn(key,seen,f"{path} duplicates {seen.get(key)}")
                        seen[key]=path

    def test_field_export(self):
        with TemporaryDirectory() as d:
            dest=Path(d)/"audio"
            run("build","@field","--extras","--wav","--out",dest)
            self.assertEqual(len(list(dest.glob("*.wav"))),19)
            self.assertEqual(len(read(dest/"pack.json")["events"]),6)
            for f in dest.glob("*.wav"):
                self.assertEqual(f.read_bytes(),(PACKS/"field"/f.name).read_bytes())

    def test_dynamic_loop(self):
        field=PACKS/"field"
        cfg=read(field/"loop.json")
        p=field/cfg["file"]
        self.assertEqual(hashlib.sha256(p.read_bytes()).hexdigest(),cfg["sha256"])
        with wave.open(str(p)) as w:
            self.assertEqual((w.getnchannels(),w.getsampwidth(),w.getframerate()),(2,2,48000))
            self.assertLess(cfg['tailStart']+cfg['fade'],w.getnframes()/w.getframerate())
        self.assertEqual(cfg['exits'],sorted(cfg['exits']))
        self.assertLess(cfg['loopStart'],cfg['loopEnd'])
        self.assertEqual(cfg['loopEnd'],cfg['exits'][-1])
        self.assertLess(max(b-a for a,b in zip(cfg['exits'],cfg['exits'][1:])),.11)
        self.assertIn((field/'hold.js').read_text(),(ROOT/'examples/field.html').read_text())

    def test_long_form_export(self):
        folder=PACKS/'nature'
        if not (folder/'ambience.json').exists():
            self.skipTest("Nature pack not installed")
        tracks=read(folder/'ambience.json')['tracks']
        with TemporaryDirectory() as d:
            dest=Path(d)/"long"
            sample=tracks[0]
            run('ambience',sample['id'],'--out',dest)
            selected=read(dest/'ambience.json')['tracks']
            self.assertIn(sample['id'],[row['id'] for row in selected])
            for row in selected:
                self.assertEqual(hashlib.sha256((dest/row['file']).read_bytes()).hexdigest(),row['sha256'])
                self.assertIs(type(row['loop']),bool)

    def test_preview_covers_only_declared_files(self):
        content=(ROOT/'examples/packs.html').read_text(encoding='utf-8')
        data=json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>',content)[1])
        self.assertFalse(data['standalone'])
        expected={p.parent.name for p in PACKS.glob('*/pack.json')}
        if (PACKS/'nature/ambience.json').is_file():
            expected.add('nature')
        self.assertEqual(set(data['groups']),expected)
        for row in data['rows']:
            for f in row['files']:
                self.assertTrue((PACKS/row['group']/f['file']).is_file())
                self.assertIs(type(f['loop']),bool)
                self.assertGreater(f['duration'],0)


if __name__ == '__main__':
    unittest.main()
