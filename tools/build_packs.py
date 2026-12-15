"""Make the offline, on-demand audio index and portable optional pack ZIPs."""
from pathlib import Path
import argparse
import hashlib
import json
import wave
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PACKS = ROOT / 'packs'
TITLE = {'nature':'自然长音', 'field':'连续实录', 'foley':'动作拟音',
         'motion':'机械生活', 'arcana':'奇幻界面'}

def read_json(p):
    return json.loads(p.read_text(encoding='utf-8'))

def check_credit(source):
    author = source['author']
    url = source.get('url') or source.get('source')
    if not author or not url.startswith('https://') or source.get('license') != 'CC0-1.0':
        raise ValueError(f'Check source record for {author}')
    if not source['license_url'].startswith('https://creativecommons.org/publicdomain/zero/1.0'):
        raise ValueError('Review CC0 link')
    return {'author':author, 'href':url}

def asset(folder, name):
    p = (folder/name).resolve()
    if not p.is_relative_to(folder.resolve()) or not p.is_file():
        raise ValueError(f'Invalid file {name}')
    return p

def read_pack(folder):
    kind=folder.name
    rows=[]
    if kind=='nature':
        for t in read_json(folder/'ambience.json')['tracks']:
            p=asset(folder,t['file'])
            if hashlib.sha256(p.read_bytes()).hexdigest()!=t['sha256']:
                raise ValueError('Changed audio: '+t['file'])
            rows.append(dict(id=t['id'],label=t['label'],tags=t.get('tags',[]),
                             credits=[check_credit(t)],group=kind,
                             files=[dict(file=t['file'],duration=t['duration'],
                                         original=t.get('changes',''),loop=t['loop'])]))
        return rows
    data=read_json(folder/'pack.json')
    for key,event in data['events'].items():
        sources=[check_credit(data['sources'][s]) for s in event['sources']]
        if not sources or not event['files'] or len(event['files'])!=len(event['originals']):
            raise ValueError('Missing provenance for '+key)
        files=[]
        for filename,orig in zip(event['files'],event['originals']):
            p=asset(folder,filename)
            with wave.open(str(p)) as w:
                seconds=w.getnframes()/w.getframerate()
                if w.getnchannels()!=1 or w.getsampwidth()!=2 or not 0<seconds<=15:
                    raise ValueError(f'Invalid audio {p}')
            files.append(dict(file=filename,duration=round(seconds,3),original=orig,loop=False))
        rows.append(dict(id=key,label=event.get('label',key),tags=event['tags'],
                         credits=sources,group=kind,files=files))
    return rows

def page(rows, standalone=False):
    base=(ROOT/'tools/templates/packs.html.in').read_text(encoding='utf-8')
    base=base.replace('<html lang="zh-CN">','<html lang="zh-CN">\n<!--\n'+(ROOT/'LICENSE').read_text(encoding='utf-8')+'-->')
    groups={k:v for k,v in TITLE.items() if any(r['group']==k for r in rows)}
    model=dict(rows=rows,groups=groups,standalone=standalone)
    return base.replace('__PACKS_JSON__',json.dumps(model,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c'))

def make_zip(folder,rows):
    dest=ROOT/'dist'/('SFX-'+folder.name+'.zip')
    dest.parent.mkdir(exist_ok=True)
    with ZipFile(dest,'w',ZIP_DEFLATED) as z:
        custom=folder/'index.html'
        if custom.is_file():
            z.write(custom,'index.html')
        z.writestr('browse.html' if custom.is_file() else 'index.html',page(rows,True))
        z.write(ROOT/'LICENSE','LICENSE')
        if folder.name == 'field':
            original=(ROOT/'examples/field.html').read_text(encoding='utf-8')
            z.writestr('field.html',original.replace('href="library.html"','href="index.html"'))
        for p in sorted(folder.rglob('*')):
            if p == custom or not p.is_file() or p.is_symlink():
                continue
            if p.suffix.lower() in {'.wav','.mp3','.flac','.ogg','.json','.m4a','.md','.js','.tsv','.csv','.txt','.py','.html'}:
                z.write(p,p.relative_to(folder).as_posix())
    print(dest.name,round(dest.stat().st_size/1048576,1),'MiB')

def build(selected,archives=False):
    combined=[]
    for kind in selected:
        folder=PACKS/kind
        if not (folder/('ambience.json' if kind=='nature' else 'pack.json')).exists():
            continue
        rows=read_pack(folder)
        print(kind,len(rows),'events',sum(len(t['files']) for t in rows),'clips')
        if archives:
            make_zip(folder,rows)
        combined.extend(rows)
    if not combined or len({r['id'] for r in combined})!=len(combined):
        raise ValueError('Missing packs or duplicate IDs')
    (ROOT/'examples/packs.html').write_text(page(combined),encoding='utf-8')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archives',action='store_true')
    parser.add_argument('--only',nargs='+',choices=TITLE)
    opts=parser.parse_args()
    build(opts.only or TITLE,opts.archives)
