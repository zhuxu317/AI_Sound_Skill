"""Build the standalone games from the CC0 banks."""
from pathlib import Path
from tempfile import TemporaryDirectory
import base64, hashlib, json, struct, subprocess, sys, wave
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'examples/sports-src'
def build(output=ROOT/"examples/sports.html",extra=None):
    with TemporaryDirectory() as d:
        bank=Path(d)/'bank.js'
        args=[sys.executable,'-B',str(ROOT/'game-sfx-engineer/scripts/sfx.py'),
              'build','--pack',str(ROOT/'packs/sports/pack.json')]
        if extra is not None:
            if output.resolve()==(ROOT/'examples/sports.html').resolve():
                raise ValueError('Use a separate output for extra recordings')
            args.extend(['--pack',str(extra)])
        args.append('@sports')
        if extra is not None:
            args.append('@sports_nc')
        subprocess.run([*args,'--out',str(bank)],check=True)
        html=(SRC/'game.html').read_text()
        for tag,script in [('bank',bank),('ui',ROOT/'examples/games-ui.js'),('court',SRC/'court.js'),('play',SRC/'play.js')]:
            html=html.replace('<!--'+tag+'-->','<script>\n'+script.read_text().replace('</script','<\\/script')+'\n</script>')
        if extra is not None:
            html=html.replace('五项挑战 · AI Sound Skill','五项挑战 · 非商用加录版')
        output.write_text(html,encoding='utf-8')
def build_duel(output=ROOT/'examples/duel.html'):
    src=ROOT/'examples/duel-src'
    with TemporaryDirectory() as d:
        bank=Path(d)/'bank.js'
        subprocess.run([sys.executable,'-B',str(ROOT/'game-sfx-engineer/scripts/sfx.py'),
                        'build','--extras','swing','metal','metal_heavy','foley_ring','foley_thump',
                        '--out',str(bank)],check=True)
        html=(src/'game.html').read_text()
        for key,file in [('bank',bank),('ui',ROOT/'examples/games-ui.js'),('art',src/'art.js'),('play',src/'play.js')]:
            html=html.replace('<!--'+key+'-->','<script>\n'+file.read_text().replace('</script','<\\/script')+'\n</script>')
        output.write_text(html,encoding='utf-8')

ARCADE = {
    'underrun': 'shot field_single field_ring foley_hard_snap laser hull arcana_piston foley_dent rupture foley_thump shield foley_scrape_ring arcana_ricochet',
    'cards': 'card_slide card_place card_push card_fan chip chips',
}


def field_loop():
    """Downmix the CC0 stereo take, retaining the original loop and release points."""
    folder = ROOT/'packs/field'
    meta = json.loads((folder/'loop.json').read_text())
    path = folder/meta['file']
    if hashlib.sha256(path.read_bytes()).hexdigest() != meta['sha256']:
        raise ValueError('Field recording changed')
    with wave.open(str(path)) as wav:
        if (wav.getnchannels(), wav.getsampwidth()) != (2, 2):
            raise ValueError('Expected stereo PCM16')
        raw = wav.readframes(wav.getnframes())
        pcm = b''.join(struct.pack('<h', (l+r)//2) for l,r in struct.iter_unpack('<hh', raw))
        clip = dict(rate=wav.getframerate(), pcm=base64.b64encode(pcm).decode())
    points = {key: meta[key] for key in ('loopStart','loopEnd','tailStart','fade')}
    event = dict(sustain=points, gain=1, pitch=0, voices=2, priority=6, cooldown=0,
                 clips=[clip], sources=['field-cc0'], originals=meta['originals'])
    return 'GameSFXBank.events.field_hold=' + json.dumps(event) + ';'


def build_arcade(game):
    src = ROOT/'examples/arcade-src'
    with TemporaryDirectory() as tmp:
        bank = Path(tmp)/'bank.js'
        subprocess.run([sys.executable, '-B', str(ROOT/'game-sfx-engineer/scripts/sfx.py'),
                        'build', '--extras', *ARCADE[game].split(), '--out', str(bank)], check=True)
        files = [bank, src.parent/'games-ui.js', src/'locale.js']
        if game == 'underrun':
            folder = src.parent/'underrun-src'
            files.extend(folder/(key+'.js') for key in ('engine','effects','mixer','controls'))
        else:
            files.extend(src/(key+'.js') for key in ('art','cards','sound','play'))
        scripts = []
        for path in files:
            js = path.read_text(encoding='utf-8')
            if path == bank and game == 'underrun':
                js += field_loop()
            scripts.append('<script>\n' + js.replace('</script','<\\/script') + '\n</script>')
        page = (src/'game.html').read_text().replace('GAME_ID', game)
        if game == 'underrun':
            page = page.replace('width="1280" height="720"', 'width="1024" height="576"')
        (src.parent/(game+'.html')).write_text(page.replace('<!--scripts-->', '\n'.join(scripts)), encoding='utf-8')


if __name__=='__main__':
    build()
    build_duel()
    for game in ARCADE:
        build_arcade(game)
