"""Build a clean offline source release and its downloadable components.

Run from a reviewed checkout. No Git history, installed optional banks, build
cache or network access is required. The staging build re-renders the gallery
from the selected files rather than reusing a working developer gallery.
"""
import argparse
from hashlib import sha256
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

if __package__:
    from . import build_packs as packs, catalog, package_skill as skill
else:
    import build_packs as packs
    import catalog
    import package_skill as skill

ROOT = packs.ROOT
SOURCE_ZIP = 'game-sfx-skill.zip'
PREFIX = 'game-sfx-skill/'
# This is deliberately closed. Add a new path here when its distribution
# rights and contents have been reviewed, even if Git already tracks it.
PUBLIC = {
    '': '.gitignore .nojekyll LICENSE AUDIO.md CREDITS.md README.md GUIDE.md CONTRIBUTING.md index.html',
    'docs/assets': 'signal.svg',
    'docs': 'de.md es.md fr.md it.md ja.md ko.md pt-BR.md zh-CN.md zh-TW.md',
    'examples': ('games-ui.js reel-scenes.js gallery.html duel.html showreel.html poster.jpg four-games.jpg showreel.mp4 showreel-credits.md '
                 'showreel.wav compare.wav tour.wav listening-desk.png library-preview.png '
                 'field.html drop.html drop.template.html library.html library.template.html '
                 'listen.html lab.template.html packs.html window.html sports.html underrun.html cards.html'),
    'examples/preview': 'samples.js ball.svg burst.svg cat.svg engine.svg steps.svg sword.svg sports.webp duel.webp underrun.webp cards.webp',
    'examples/arcade-src': 'game.html art.js locale.js sound.js play.js cards.js',
    'examples/underrun-src': 'engine.js effects.js mixer.js controls.js LICENSE.md',
    'examples/duel-src': 'game.html art.js play.js',
    'examples/sports-src': 'game.html play.js court.js',
    'tools': ('demo.cjs gallery.cjs build_examples.py build_sports.py build_packs.py catalog.py check_bylines.py release.py package_skill.py '
              'prepare_core.py prepare_expansion.py prepare_field.py prepare_workshop.py '
              'preview.cjs tour.cjs wave.cjs'),
    'tools/templates': ('drop.html.in field.html.in held.html.in lab.html.in library.html.in '
                        'packs.html.in rooms.html.in steps.html.in'),
    'packs/rooms': ('README.md bundle.py prepare.py bus.js rooms.json sources.json index.html '
                    'room_bathroom.wav room_bedroom.wav room_church.wav room_hall.wav '
                    'room_parking.wav room_stairs.wav'),
    'tests': ('games.cjs browser.cjs compat.cjs duration.cjs field.cjs held.cjs jump.cjs piano.cjs listening-pack.cjs packs.cjs rooms.cjs player.test.cjs synth.test.cjs '
              'test_kit.py test_packs.py test_release.py window.cjs'),
    'research': 'README.md field-recordings.md open-films.md usage-limits.md video-cc0.md',
    'research/video-demo': ('README.md albany_birdsong.json albany_birdsong.wav '
                            'darke-lake-wind.json darke-lake-wind.wav '
                            'mission-creek-gulls-waves.json mission-creek-gulls-waves.wav'),
}


def reviewed_files():
    paths = [ROOT/directory/name for directory, names in PUBLIC.items() for name in names.split()]
    paths.extend(skill.core_files(skill.SKILL))
    for kind in packs.TITLE:
        folder = packs.PACKS/kind
        paths.extend(packs.pack_files(folder, packs.read_pack(folder)))
    for p in paths:
        if not p.is_file() or p.resolve() != p:
            raise ValueError(f'Missing file or symlink: {p.name}')
    if len(set(paths)) != len(paths):
        raise ValueError('Repeated release path')
    return {p.relative_to(ROOT).as_posix(): p for p in paths}


def verify_extra_audio():
    rows = packs.read_json(packs.PACKS/'rooms'/'rooms.json')
    declared = {n for n in PUBLIC['packs/rooms'].split() if n.endswith('.wav')}
    if declared != {row['file'] for row in rows.values()}:
        raise ValueError('Check the response file list')
    for row in rows.values():
        packs.check_credit(row)
        path = packs.asset(packs.PACKS/'rooms', row['file'])
        if sha(path) != row['sha256']:
            raise ValueError('Changed room response '+path.name)
    field = packs.PACKS/'field'
    config = packs.read_json(field/'loop.json')
    if config['file'] != 'dynamic.wav' or config['sha256'] != sha256((field/'dynamic.wav').read_bytes()).hexdigest():
        raise ValueError('Check the interactive loop')
    for name in PUBLIC['research/video-demo'].split():
        if name.endswith('.json'):
            p = ROOT/'research/video-demo'/name
            src = packs.read_json(p)
            packs.check_credit(src)
            if (src['output'] != p.with_suffix('.wav').name or not src.get('rights_note') or
                    sha256(p.with_suffix('.wav').read_bytes()).hexdigest() != src['output_sha256']):
                raise ValueError(f'Check the video excerpt for {name}')


def check_text(path):
    if path.suffix in ('.wav','.ogg','.png','.mp4','.jpg','.webp'):
        return
    data = path.read_text(encoding='utf-8')
    patterns = (r'/(?:Users|home)/[^/\s]+/', r'/private[/]tmp/', r'file:/{2,}\S',
                r'-----BEGIN [A-Z ]*PRIVATE KEY-----', r'gh[pousr]_[0-9A-Za-z]{32,}',
                r'github_pat_[0-9A-Za-z_]{30,}', r'\bAKIA[A-Z0-9]{16}\b')
    if any(re.search(rx, data) for rx in patterns):
        raise ValueError(f'Review possible private data in {path.name}')


def run(root, *args):
    subprocess.run([sys.executable, '-B', *args], cwd=root, check=True)


def sha(path):
    h = sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''):
            h.update(block)
    return h.hexdigest()


def installed_tree(source):
    """Rearrange only the public tree. Never read a developer's optional/ folder."""
    layout = {}
    for name, path in source.items():
        if name.startswith('game-sfx-engineer/') and '/optional/' not in name:
            layout[name] = path
        elif name.startswith('packs/'):
            layout['game-sfx-engineer/optional/' + name[len('packs/'):]] = path
    layout['game-sfx-engineer/optional/AUDIO.md'] = source['AUDIO.md']
    layout['game-sfx-engineer/optional/LICENSE'] = source['LICENSE']
    return layout


def build(dest):
    if dest.exists() and any(dest.iterdir()):
        raise ValueError('Choose a new or empty release directory')
    verify_extra_audio()
    rows = catalog.inventory()
    table = catalog.csv_bytes(rows)
    files = reviewed_files()
    dest.parent.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=dest.parent) as tmp:
        stage = Path(tmp)/'stage'
        out = Path(tmp)/'output'
        out.mkdir()
        for name, src in files.items():
            check_text(src)
            target = stage/name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, target)
        guide = stage/'GUIDE.md'
        guide.write_text(catalog.update_guide(guide.read_text(encoding='utf-8'), rows),
                         encoding='utf-8')
        (stage/'catalog.csv').write_bytes(table)
        check_text(stage/'catalog.csv')
        run(stage, 'tools/build_examples.py')
        run(stage, 'tools/build_sports.py')
        run(stage, 'tools/build_packs.py', '--archives')
        run(stage, 'tools/package_skill.py')
        run(stage, '-m','unittest','discover','-s','tests')
        source = {PREFIX+name: stage/name for name in [*files,'catalog.csv']}
        for p in source.values():
            if p.suffix == '.html':
                check_text(p)
        packs.write_zip(out/SOURCE_ZIP, source)
        packs.write_zip(out/'game-sfx-engineer-full.zip',
                        installed_tree({name:stage/name for name in files}))
        room = {n:stage/'packs/rooms'/n for n in PUBLIC['packs/rooms'].split()}
        room.update({n:stage/n for n in ['LICENSE','AUDIO.md']})
        packs.write_zip(out/'SFX-rooms.zip', room)
        for name in ['game-sfx-engineer.zip','game-sfx-skill-listen.zip',
                     *(f'SFX-{kind}.zip' for kind in packs.TITLE)]:
            shutil.copyfile(stage/'dist'/name, out/name)
        (out/'catalog.csv').write_bytes(table)
        for p in out.glob('*.zip'):
            with ZipFile(p) as z:
                if z.testzip() is not None or len(z.namelist()) != len(set(z.namelist())):
                    raise ValueError(f'Corrupt or duplicate archive entry in {p.name}')
        hashes = [f'{sha(p)}  {p.name}\n' for p in sorted(out.iterdir()) if p.suffix in ('.csv','.zip')]
        (out/'SHA256SUMS').write_text(''.join(hashes), encoding='utf-8')
        dest.mkdir(exist_ok=True)
        for p in out.iterdir():
            p.replace(dest/p.name)
    print(f'Release candidate at {dest}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=ROOT/'dist'/'release')
    build(parser.parse_args().out.resolve())

