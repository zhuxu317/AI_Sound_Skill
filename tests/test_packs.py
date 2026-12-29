"""Check optional local packs without importing any authoring dependencies."""
import hashlib
import json
from pathlib import Path
import re
import struct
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
    def test_piano_velocity_layers(self):
        root = PACKS / 'piano'
        spec = read(root / 'sources.json')
        pack = read(root / 'pack.json')
        source = pack['sources']['meta-piano']
        self.assertIn(spec['commit'], source['url'])
        self.assertEqual(spec['original_sha256'], source['original_sha256'])
        self.assertEqual(len(set(spec['original_sha256'].values())), 20)
        self.assertEqual(len(pack['events']), 20)
        for note in ('c4','g4','d5','e5','g5'):
            energy = []
            for index, layer in enumerate(('pp','mp','mf','ff'), 1):
                event = pack['events']['piano_'+note+'_'+layer]
                self.assertEqual(event['pitch'], 0)
                self.assertEqual(event['originals'], [f'INSPiano_Vel{index:02d}_{note.upper()}_01.ogg'])
                with wave.open(str(root/event['files'][0]),'rb') as clip:
                    self.assertEqual(clip.getframerate(), 48000)
                    samples = struct.unpack('<12000h',clip.readframes(12000))
                    energy.append(sum(x*x for x in samples))
            self.assertTrue(all(b > a for a,b in zip(energy,energy[1:])), note)

    def test_file_search_and_hold_export(self):
        self.assertIn('arcana_shrine',run('search','--extras','ARCANA_SHRINE-02.WAV'))
        self.assertIn('city_chapel',run('ambience','city_chapel.ogg'))
        bank = read(PACKS/'held'/'pack.json')
        with TemporaryDirectory() as tmp:
            out=Path(tmp)/'clips'
            run('build','--extras','@held','--wav','--out',out)
            events=read(out/'pack.json')['events']
            self.assertEqual(set(events),set(bank['events']))
            for key,event in events.items():
                cfg=event['sustain']
                self.assertEqual(cfg,bank['events'][key]['sustain'])
                with wave.open(str(out/event['files'][0])) as w:
                    self.assertTrue(0 <= cfg['loopStart'] < cfg['loopEnd'] <= cfg['tailStart'])
                    self.assertTrue(0 < cfg['fade'] < w.getnframes()/w.getframerate()-cfg['tailStart'])
                    for k in cfg:
                        frame=cfg[k]*w.getframerate()
                        self.assertAlmostEqual(frame,round(frame))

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
        manifests = sorted(PACKS.glob('*/ambience.json'))
        tracks = [row for manifest in manifests for row in read(manifest)['tracks']]
        self.assertTrue(tracks)
        expected = {row['id'] for row in tracks}
        self.assertEqual(len(tracks),len(expected))
        self.assertEqual(len(tracks),len({row['sha256'] for row in tracks}))
        with TemporaryDirectory() as d:
            dest=Path(d)/"long"
            run('ambience','--root',PACKS,'--out',dest)
            selected=read(dest/'ambience.json')['tracks']
            self.assertEqual({row['id'] for row in selected}, expected)
            for row in selected:
                self.assertEqual(hashlib.sha256((dest/row['file']).read_bytes()).hexdigest(),row['sha256'])
                self.assertIs(type(row['loop']),bool)
        for manifest in manifests:
            folder = manifest.parent
            records = read(folder/'sources.json')['recordings']
            self.assertEqual([r['id'] for r in records], [r['id'] for r in read(manifest)['tracks']])
            self.assertEqual(len(records),len({r['source_sha256'] for r in records}))
            sample=records[0]
            self.assertIn(sample['id'],run('ambience',sample['id']))
            if sample.get('section'):
                self.assertIn(sample['id'],run('ambience',sample['section']))

    def test_preview_covers_only_declared_files(self):
        content=(ROOT/'examples/packs.html').read_text(encoding='utf-8')
        data=json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>',content)[1])
        self.assertFalse(data['standalone'])
        expected={p.parent.name for p in PACKS.glob('*/pack.json')}
        expected.add('core')
        expected.update(p.parent.name for p in PACKS.glob('*/ambience.json'))
        self.assertEqual(set(data['groups']),expected)
        shown=set()
        for row in data['rows']:
            folder=ROOT/'game-sfx-engineer/assets'/row['bank'] if 'bank' in row else PACKS/row['group']
            for f in row['files']:
                self.assertTrue((folder/f['file']).is_file())
                shown.add((folder/f['file']).relative_to(ROOT).as_posix())
                self.assertIs(type(f['loop']),bool)
                self.assertGreater(f['duration'],0)
        if (ROOT/'catalog.csv').exists():
            import csv
            with (ROOT/'catalog.csv').open(encoding='utf-8-sig') as f:
                self.assertEqual(shown,{r['path'] for r in csv.DictReader(f)})


if __name__ == '__main__':
    unittest.main()
