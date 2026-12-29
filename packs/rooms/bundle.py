"""List space effects or build a self-contained Web Audio bus with selected responses."""
import argparse
import base64
from hashlib import sha256
import json
import math
from pathlib import Path
import wave

HERE = Path(__file__).resolve().parent


def read(folder=HERE):
    rows = json.loads((folder/'rooms.json').read_text(encoding='utf-8'))
    originals = json.loads((folder/'sources.json').read_text(encoding='utf-8'))
    if len(rows) != len(originals) or not rows:
        raise ValueError('Check response count')
    for source in originals:
        key = source['id']
        row = rows[key]
        if (not key.isalpha() or key != row['id'] or row['file'] != 'room_'+key+'.wav' or
                not all(row[k]==v for k,v in source.items()) or row['license']!='CC0-1.0' or
                row['license_url']!='https://creativecommons.org/publicdomain/zero/1.0/' or
                not row['author'] or not row['url'].startswith('https://freesound.org/people/') or
                len(bytes.fromhex(row['source_sha256']))!=32 or
                not math.isfinite(row['gain']) or not 0 < row['gain'] < 1):
            raise ValueError('Review source '+key)
        path=folder/row['file']
        if path.is_symlink() or sha256(path.read_bytes()).hexdigest()!=row['sha256']:
            raise ValueError('Changed WAV '+key)
        with wave.open(str(path),'rb') as w:
            if (w.getnchannels()!=row['channels'] or w.getnchannels() not in (1,2)
                    or w.getnframes()!=row['frames'] or w.getframerate()!=row['rate']
                    or w.getsampwidth()!=2 or not any(w.readframes(w.getnframes()))):
                raise ValueError('Check encoding '+key)
    return rows


def bundle(names=()):
    rooms=read()
    if not names:
        names=list(rooms)
    if set(names)-rooms.keys():
        raise ValueError('Choose spaces from '+', '.join(rooms))
    selected={}
    for key in names:
        row=rooms[key]
        selected[key]=dict(row,wav=base64.b64encode((HERE/row['file']).read_bytes()).decode('ascii'))
    model=json.dumps(selected,ensure_ascii=True,separators=(',',':'),allow_nan=False).replace('<',r'\u003c')
    license_file=next(p/'LICENSE' for p in (HERE,HERE.parent,HERE.parent.parent) if (p/'LICENSE').is_file())
    notice=license_file.read_text(encoding='utf-8')
    return '/*!\n'+notice+'*/\n'+(HERE/'bus.js').read_text(encoding='utf-8').replace('/*ROOM_DATA*/{}',model)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rooms',nargs='*')
    parser.add_argument('--out',type=Path)
    args=parser.parse_args()
    if args.out:
        js=bundle(args.rooms)
        args.out.parent.mkdir(exist_ok=True,parents=True)
        with args.out.open('x',encoding='utf-8') as f:
            f.write(js)
    else:
        for key,row in read().items():
            print(key,row['label'],row['author'],row['url'])
