"""Build the playable, offline five-sport comparison from the optional CC0 bank."""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys,subprocess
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
        for tag,script in [('bank',bank),('court',SRC/'court.js'),('play',SRC/'play.js')]:
            html=html.replace('<!--'+tag+'-->','<script>\n'+script.read_text().replace('</script','<\\/script')+'\n</script>')
        if extra is not None:
            html=html.replace('五项挑战 · AI Sound Skill','五项挑战 · 非商用加录版')
        output.write_text(html,encoding='utf-8')
if __name__=='__main__':build()
