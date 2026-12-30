"""Regression tests for exact credits and the offline public file boundary."""
import csv
from collections import Counter
from urllib.parse import urlsplit
import re
from io import StringIO
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
import wave
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tools import build_packs as packs, catalog, check_bylines, release


class Release(unittest.TestCase):
    def test_pack_navigation(self):
        for name in packs.TITLE:
            rows = packs.read_pack(packs.PACKS / name)
            page = packs.page(rows, standalone=True)
            links = re.findall(r'<a href="([^"]+)"', page)
            local = [link.split('#')[0] for link in links if not link.startswith('https://')]
            allowed = set(packs.SUPPORT[name].split())
            if name == 'field':
                allowed.add('field.html')
            self.assertTrue(set(local) <= allowed, (name, local))
            if name == 'foley':
                self.assertIn('steps.html#jump', links)

    def test_installed_exports(self):
        """Exercise the installed CLI without the checkout's sibling packs/ folder."""
        def pcm(path):
            with wave.open(str(path), 'rb') as clip:
                return clip.getparams()[:4], clip.readframes(clip.getnframes())

        rows = catalog.inventory()
        short = {(r['event_id'], int(r['take'])): r for r in rows if r['path'].endswith('.wav')}
        long = {r['event_id']: r for r in rows if r['path'].endswith('.ogg')}
        self.assertEqual(len(short) + len(long), len(rows))
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for name, source in release.installed_tree(release.reviewed_files()).items():
                target = folder / name
                target.parent.mkdir(exist_ok=True, parents=True)
                shutil.copyfile(source, target)
            skill = folder / 'game-sfx-engineer'
            cli = skill / 'scripts/sfx.py'
            for label, args in [('all', []), ('first', ['--variants', '1'])]:
                dest = folder / label
                subprocess.run([sys.executable, '-B', cli, 'build', '--extras', 'all', '--wav',
                                '--out', dest, *args], cwd=folder, check=True, stdout=subprocess.DEVNULL)
                bank = packs.read_json(dest / 'pack.json')
                exported = {}
                for key, event in bank['events'].items():
                    for i, name in enumerate(event['files']):
                        row = short[key, i + 1]
                        exported[key, i + 1] = name
                        expected = ROOT / row['path']
                        self.assertTrue(pcm(expected) == pcm(dest / name), name)
                        self.assertEqual(event['originals'][i], row['original'])
                        ids = [event['take_sources'][i]] if 'take_sources' in event else event['sources']
                        credits = [bank['sources'][sid] for sid in ids]
                        self.assertEqual(catalog.join(s['author'] for s in credits), row['authors'])
                        self.assertEqual(catalog.join(s['url'] for s in credits), row['source_pages'])
                self.assertEqual(set(exported), {k for k in short if not args or k[1] == 1})
                self.assertEqual(set(exported.values()), {p.name for p in dest.glob('*.wav')})
            dest = folder / 'long'
            subprocess.run([sys.executable, '-B', cli, 'ambience', '--out', dest],
                           cwd=folder, check=True, stdout=subprocess.DEVNULL)
            tracks = packs.read_json(dest / 'ambience.json')['tracks']
            self.assertEqual({t['id'] for t in tracks}, set(long))
            for track in tracks:
                row = long[track['id']]
                self.assertEqual(release.sha(dest / track['file']), row['sha256'])
                self.assertEqual(track['author'], row['authors'])
                self.assertEqual(track['source'], row['source_pages'])
            subprocess.run([sys.executable, '-B', skill / 'optional/rooms/bundle.py',
                            'stairs', 'church', '--out', folder / 'rooms.js'], cwd=folder, check=True)
            self.assertIn('room_stairs.wav', (folder / 'rooms.js').read_text(encoding='utf-8'))

    def test_asset_inventory(self):
        rows = catalog.inventory()
        selected = release.reviewed_files()
        self.assertTrue(rows)
        for row in rows:
            self.assertIn(row['path'], selected)
            self.assertEqual(row['license'], 'CC0-1.0')
            self.assertTrue(row['authors'])
            self.assertTrue(row['source_pages'].startswith('https://'))
            self.assertEqual(row['sha256'], release.sha(selected[row['path']]))
        audio = {k for k in selected if k.endswith(('.wav','.ogg'))}
        extra = audio - {r['path'] for r in rows}
        responses = packs.read_json(packs.PACKS/'rooms'/'rooms.json')
        self.assertEqual(len(responses), 6)
        extra -= {'packs/rooms/'+r['file'] for r in responses.values()}
        self.assertEqual(extra, {'packs/field/dynamic.wav','examples/tour.wav','examples/compare.wav','examples/showreel.wav',
                                 'research/video-demo/albany_birdsong.wav',
                                 'research/video-demo/mission-creek-gulls-waves.wav',
                                 'research/video-demo/darke-lake-wind.wav'})
        release.verify_extra_audio()
        field = packs.read_json(packs.PACKS/'field'/'pack.json')['sources']['field-cc0']
        for row in rows:
            if row['pack'] == 'field':
                self.assertEqual(row['source_sha256'],field['original_sha256'][row['original'].split(' @ ')[0]])
        self.assertFalse(any('/optional/' in k or 'workshop.html' in k or 'collection.md' in k
                             or k.startswith(('.git/','dist/')) for k in selected))
        table = catalog.csv_bytes(rows).decode('utf-8-sig')
        self.assertEqual(len(list(csv.DictReader(StringIO(table)))), len(rows))
        guide=(ROOT/'GUIDE.md').read_text(encoding='utf-8')
        self.assertEqual(guide,catalog.update_guide(guide,rows),
                         'Run python3 tools/catalog.py to refresh the GUIDE.md counts.')
        self.assertEqual((ROOT/'CREDITS.md').read_text(encoding='utf-8'),
                         catalog.credits_markdown(rows),
                         'Run python3 tools/catalog.py to refresh source credits.')
        if (ROOT/'catalog.csv').exists():
            self.assertEqual((ROOT/'catalog.csv').read_bytes(), catalog.csv_bytes(rows),
                             'Run python3 tools/catalog.py after editing sound metadata.')

    def test_project_links(self):
        public = release.reviewed_files()
        project = 'https://zhuxu317.github.io/game-sfx-skill/'
        for name, src in public.items():
            if not name.endswith(('.html', '.md', '.js')):
                continue
            text = src.read_text(encoding='utf-8')
            for link in re.findall(r'https://zhuxu317\.github\.io/[\w./-]+', text):
                self.assertTrue(link.startswith(project), (name, link))
                path = link[len(project):]
                if path and not path.endswith('/'):
                    self.assertIn(path, public, (name, link))
            if name in ('examples/cards.html', 'examples/duel.html', 'examples/sports.html',
                        'examples/underrun.html', 'examples/showreel.html', 'examples/gallery.html'):
                self.assertIn('Game SFX Skill', text, name)

    def test_translated_homepages(self):
        public = release.reviewed_files()
        # catalog.csv is created during staging, after reviewed_files().
        included = set(public) | {'catalog.csv'}
        pages = {'README.md'} | {'docs/' + name for name in release.PUBLIC['docs'].split()}
        self.assertEqual(len(pages), 10)
        counts = Counter()
        sources = set()
        for row in catalog.inventory():
            urls = row['source_pages'].split(' | ')
            sources.update(urls)
            hosts = {urlsplit(u).hostname for u in urls}
            self.assertEqual(len(hosts), 1, 'Check multi-platform mixes before summing clips')
            counts[catalog.SOURCE_SITES[hosts.pop()].lower().replace(' ', '-')] += 1
        self.assertIn('## Noncommercial', public['AUDIO.md'].read_text(encoding='utf-8'))
        for name in pages:
            text = public[name].read_text(encoding='utf-8')
            languages = re.findall(r'\]\(([^)]+\.md)\)', text.splitlines()[0])
            def path(url):
                return (public[name].parent / urlsplit(url).path).resolve().relative_to(ROOT).as_posix()
            self.assertEqual({path(url) for url in languages}, pages - {name})
            for target in re.findall(r'\]\(([^)]+)\)', text):
                if not target.startswith(('https://', '#')):
                    self.assertIn(path(target), included)
            lang = 'en' if name=='README.md' else Path(name).stem
            self.assertIn('alt="Game SFX Skill"', text)
            for demo in ('sports','duel','underrun','cards','showreel','gallery'):
                self.assertIn(f'https://zhuxu317.github.io/game-sfx-skill/examples/{demo}.html?lang={lang}"',text)
            for src in re.findall(r'<img src="([^"]+)"', text):
                self.assertIn(path(src), public)
            rows = re.findall(r'CREDITS\.md#([a-z-]+)\) \| [^|\n]+ \| (\d+) \|', text)
            self.assertEqual({site: int(total) for site, total in rows}, counts, name)
            self.assertIn(str(len(sources)), text)
            self.assertIn('AUDIO.md#noncommercial', text)
            self.assertIn('CC BY-NC', text)
            for pack in ('Game-Lab-NC', 'SFX-sports-NC', 'SFX-impact-extra-NC'):
                self.assertIn('/'+pack+'.zip)', text)
            self.assertIn('examples/four-games.jpg', text)
            self.assertIn('32', text.split('examples/four-games.jpg')[0].splitlines()[-1])
            if lang=='zh-CN':
                self.assertEqual(re.findall(r'showreel.html\?lang=zh-CN&scene=(\w+)', text),
                                 ['underrun','basketball','duel','cards','tennis','football','ping','golf'])
            self.assertIn('~/.claude/skills/', text)
            self.assertIn('~/.codex/skills/', text)
            for scene in ('sports', 'duel', 'underrun', 'cards'):
                self.assertIn(f'preview/{scene}.webp', text)
            for clip in ('burst', 'sword', 'engine', 'ball', 'steps', 'cat'):
                self.assertIn(f'gallery.html?lang={lang}&amp;clip={clip}"', text)
                self.assertIn(f'preview/{clip}.svg', text)
            self.assertIn('showreel.wav?raw=true', text)
            prompts = re.findall(r'```text\n(.*?)\n```', text, flags=re.S)
            self.assertEqual(len(prompts), 2)
            for prompt in prompts:
                self.assertIn('$game-sfx-engineer', prompt)
                self.assertIn('game-sfx-engineer/SKILL.md', prompt)

    def test_distinct_previews(self):
        for name, seconds in [('compare',15), ('showreel',32)]:
            with wave.open(str(ROOT/'examples'/f'{name}.wav')) as audio:
                self.assertEqual(audio.getnframes(),seconds*audio.getframerate())

    def test_displayed_credits(self):
        page = ('<script type="application/ld+json">Author: Site owner Sound number: 3,598</script>'
                '<p>CC0 (public domain)</p><strong>Author</strong>: <a>One &amp; Two</a>'
                '<br><strong>Sound number</strong>: 3,598')
        self.assertEqual(check_bylines.byline(page), (3598, "One & Two"))
        with self.assertRaises(ValueError):
            check_bylines.byline(page.replace('<a>One &amp; Two</a>',''))
        with self.assertRaises(ValueError):
            check_bylines.byline(page.replace('CC0','Custom terms'))

    def test_manifest_file_selection(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)/'field'
            folder.mkdir()
            for name in ['README.md',*packs.SUPPORT['field'].split(),
                         'take.wav','notes.md','unapproved.wav','scratch.json']:
                (folder/name).write_bytes(b'test')
            rows = [{'files':[{'file':'take.wav'}]}]
            public = {p.name for p in packs.pack_files(folder,rows)}
            self.assertIn('take.wav',public)
            self.assertFalse(public & {'notes.md','unapproved.wav','scratch.json'})
            with self.assertRaises(ValueError):
                packs.pack_files(folder,rows+rows)
            with self.assertRaises(ValueError):
                packs.asset(folder,'../field/take.wav')
            with self.assertRaises(ValueError):
                packs.asset(folder,str(folder/'take.wav'))
            with self.assertRaises(ValueError):
                packs.check_credit(dict(author='name',url='https://example.org/',license='CC0-1.0',
                                        license_url=catalog.CC0+'other'))
            if sys.platform != 'win32':
                (folder/'note.wav').symlink_to(folder/'take.wav')
                with self.assertRaises(ValueError):
                    packs.asset(folder,'note.wav')

    def test_full_skill_layout(self):
        files = release.reviewed_files()
        files['game-sfx-engineer/optional/unreviewed/private.wav'] = Path('unused')
        installed = release.installed_tree(files)
        base = 'game-sfx-engineer/'
        self.assertIn(base+'SKILL.md',installed)
        self.assertTrue(all(name.startswith(base) for name in installed))
        self.assertFalse(any('unreviewed' in name for name in installed))
        for name in packs.TITLE:
            folder = base+'optional/'+name+'/'
            self.assertIn(folder+('ambience.json' if name in packs.AMBIENCE else 'pack.json'),
                          installed)
        for row in catalog.inventory():
            path = row['path']
            if path.startswith('packs/'):
                path = base+'optional/'+path[len('packs/'):]
            self.assertIn(path,installed)

    def test_per_take_export(self):
        with TemporaryDirectory() as tmp:
            dest = Path(tmp)/'game'
            cli = ROOT/'game-sfx-engineer/scripts/sfx.py'
            subprocess.run([sys.executable,str(cli),'build','--extras','--wav','--variants','1',
                            'motion_hinge_chirp','arcana_sigil','boom','--out',str(dest)],
                           capture_output=True, check=True)
            selected = packs.read_json(dest/'pack.json')
            for key in ('motion_hinge_chirp','arcana_sigil'):
                row = selected['events'][key]
                self.assertEqual(row['sources'],row['take_sources'])
                self.assertEqual(len(row['sources']),1)
                self.assertEqual(len(row['files']),1)
            self.assertEqual(len(selected['events']['boom']['sources']),2)
            self.assertEqual(len(selected['sources']),4)

    def test_clean_stable_zip(self):
        with TemporaryDirectory() as tmp:
            dest = Path(tmp)/'proof.zip'
            packs.write_zip(dest, {'b': b'b', 'a': b'a'})
            before = release.sha(dest)
            packs.write_zip(dest, {'a': b'a', 'b': b'b'})
            self.assertEqual(before, release.sha(dest))
            with ZipFile(dest) as z:
                self.assertEqual(z.namelist(), ['a','b'])
                self.assertIsNone(z.testzip())
            marker = Path(tmp)/'note.txt'
            marker.write_text('/'+'Users'+'/name/private.wav', encoding='utf-8')
            with self.assertRaises(ValueError):
                release.check_text(marker)


if __name__ == '__main__':
    unittest.main()

