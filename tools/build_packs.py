"""Make the offline, on-demand audio index and portable optional pack ZIPs."""
from pathlib import Path
import argparse
import hashlib
import json
import re
from tempfile import TemporaryDirectory
import wave
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PACKS = ROOT / 'packs'
TITLE = {'city':'城市长音', 'nature':'自然长音', 'field':'连续实录', 'foley':'动作拟音',
         'motion':'机械生活', 'held':'持续动作', 'fauna':'动物鸣叫', 'arcana':'奇幻界面',
         'piano':'钢琴力度', 'sports':'体育实录'}
AMBIENCE = {'city','nature'}
SECTION_TAG = {'motion','arcana','foley','held','fauna','piano','sports'}
GENERATED_INDEX = {'city','motion','fauna','sports'}
CORE_GROUPS = {
    'steps': '脚步', 'impact': '动作碰撞', 'room': '场景互动', 'loot': '物品拾取',
    'fantasy': '奇幻', 'space': '科幻', 'table': '桌游', 'interface': '界面', 'arcade': '街机',
}
# Only named support files and audio referenced by the manifest may ship.
SUPPORT = {
    'sports': 'pack.json selection.json edits.json index.html prepare.py',
    'city': 'ambience.json sources.json index.html',
    'nature': 'ambience.json sources.json prepare.py',
    'field': 'pack.json hold.js dynamic.wav loop.json',
    'foley': 'pack.json archives.json listen.html steps.html prepare.py processing.tsv takes.tsv tracks.js',
    'motion': 'pack.json sources.json index.html prepare.py edits.json selection.tsv',
    'held': 'pack.json sources.json index.html prepare.py',
    'fauna': 'pack.json index.html prepare.py edits.json',
    'arcana': 'pack.json catalog.js index.html prepare.py processing.csv',
    'piano': 'pack.json sources.json edits.json index.html prepare.py',
}

def read_json(p):
    return json.loads(p.read_text(encoding='utf-8'))

def check_credit(source):
    author = source['author']
    url = source.get('url') or source.get('source')
    if not author or not url.startswith('https://') or source.get('license') != 'CC0-1.0':
        raise ValueError(f'Check source record for {author}')
    if source['license_url'].rstrip('/') != 'https://creativecommons.org/publicdomain/zero/1.0':
        raise ValueError('Review CC0 link')
    return {'author':author, 'href':url}

def asset(folder, name):
    p = folder / name
    if (not re.fullmatch(r'[a-zA-Z0-9_][a-zA-Z0-9_.-]*', name) or
            p.resolve() != folder.resolve()/name or not p.is_file()):
        raise ValueError(f'Invalid file {name}')
    return p

def read_pack(folder):
    kind=folder.name
    rows=[]
    if kind in AMBIENCE:
        for t in read_json(folder/'ambience.json')['tracks']:
            p=asset(folder,t['file'])
            if hashlib.sha256(p.read_bytes()).hexdigest()!=t['sha256']:
                raise ValueError('Changed audio: '+t['file'])
            rows.append(dict(id=t['id'],label=t['label'],tags=t.get('tags',[]),
                             credits=[check_credit(t)],group=kind,section=t.get('section',''),
                             files=[dict(file=t['file'],duration=t['duration'],
                                         original=t.get('changes',''),loop=t['loop'])]))
        return rows
    data=read_json(folder/'pack.json')
    for key,event in data['events'].items():
        sources=[check_credit(data['sources'][s]) for s in event['sources']]
        if not sources or not event['files'] or len(event['files'])!=len(event['originals']):
            raise ValueError('Missing provenance for '+key)
        files=[]
        mapping=event.get('take_sources')
        if mapping is not None and (len(mapping)!=len(event['files']) or set(mapping)!=set(event['sources'])):
            raise ValueError('Incorrect source mapping for '+key)
        for i,(filename,orig) in enumerate(zip(event['files'],event['originals'])):
            p=asset(folder,filename)
            with wave.open(str(p)) as w:
                seconds=w.getnframes()/w.getframerate()
                if w.getnchannels()!=1 or w.getsampwidth()!=2 or not 0<seconds<=15:
                    raise ValueError(f'Invalid audio {p}')
            files.append(dict(file=filename,duration=round(seconds,3),original=orig,loop=False))
            if mapping is not None:
                files[-1]['credit']=event['sources'].index(mapping[i])
        # These authoring tables reserve the first tag for their original section.
        section=event['tags'][0] if kind in SECTION_TAG else ''
        rows.append(dict(id=key,label=event.get('label',key),tags=event['tags'],section=section,
                         credits=sources,group=kind,files=files))
    return rows

def core_rows():
    rows=[]
    for bank in ('core','expansion','kenney'):
        folder=ROOT/'game-sfx-engineer'/'assets'/bank
        events=read_json(folder/'pack.json')['events']
        for row in read_pack(folder):
            row.update(group='core', bank=bank,
                       section=CORE_GROUPS[events[row['id']]['group']])
            rows.append(row)
    return rows

def page(rows, standalone=False):
    base=(ROOT/'tools/templates/packs.html.in').read_text(encoding='utf-8')
    base=base.replace('<html lang="zh-CN">','<html lang="zh-CN">\n<!--\n'+(ROOT/'LICENSE').read_text(encoding='utf-8')+'-->')
    groups={k:v for k,v in {'core':'核心音效',**TITLE}.items() if any(r['group']==k for r in rows)}
    if standalone:
        if len(groups) != 1:
            raise ValueError('A standalone gallery needs exactly one pack')
        links = {
            'field': '<a href="field.html">连续实录对比</a>',
            'held': '<a href="index.html">按住试听</a>',
            'foley': '<a href="steps.html">八种地面</a><a href="steps.html#jump">起跳与落地</a>',
            'arcana': '<a href="index.html">奇幻界面试听</a>',
            'piano': '<a href="index.html">钢琴力度对比</a>',
        }.get(next(iter(groups)), '')
        nav = '<div class="line" id="links">'+links+'</div>' if links else ''
        base, n = re.subn(r'<div class="line" id="links">.*?</div>', nav, base)
        if n != 1:
            raise ValueError('Missing gallery navigation')
    model=dict(rows=rows,groups=groups,standalone=standalone)
    return base.replace('__PACKS_JSON__',json.dumps(model,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c'))

def pack_files(folder, rows):
    """Return the reviewed pack contents, independent of local scratch files."""
    if folder.is_symlink():
        raise ValueError(f'Invalid pack folder {folder.name}')
    names=['README.md',*SUPPORT[folder.name].split()]
    audio=[f['file'] for row in rows for f in row['files']]
    suffix='.ogg' if folder.name in AMBIENCE else '.wav'
    if any(not n.endswith(suffix) for n in audio) or len(set(names+audio))!=len(names+audio):
        raise ValueError(f'Duplicate or invalid filenames in {folder.name}')
    return [asset(folder,n) for n in sorted(names+audio)]


def write_zip(dest, files):
    """Fixed timestamps and permissions give stable hashes on repeat builds."""
    dest.parent.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=dest.parent) as tmp:
        pending=Path(tmp)/dest.name
        with ZipFile(pending,'w') as z:
            for name,source in sorted(files.items()):
                entry=ZipInfo(name)
                entry.create_system=3
                entry.external_attr=0o100644 << 16
                data=source.read_bytes() if isinstance(source,Path) else source
                z.writestr(entry,data,compress_type=ZIP_DEFLATED)
        pending.replace(dest)
    digest=hashlib.sha256(dest.read_bytes()).hexdigest()
    dest.with_suffix('.zip.sha256').write_text(f'{digest}  {dest.name}\n',encoding='utf-8')
    print(dest.name,round(dest.stat().st_size/1048576,1),'MiB')


def make_zip(folder,rows):
    files={p.name:p for p in pack_files(folder,rows)}
    if folder.name not in GENERATED_INDEX:
        files['browse.html' if 'index.html' in files else 'index.html']=page(rows,True)
    files['LICENSE']=ROOT/'LICENSE'
    files['AUDIO.md']=ROOT/'AUDIO.md'
    if folder.name == 'city':
        files['prepare.py']=PACKS/'nature'/'prepare.py'
    if folder.name == 'field':
        original=(ROOT/'examples/field.html').read_text(encoding='utf-8')
        files['field.html']=original.replace('href="library.html"','href="index.html"')
    write_zip(ROOT/'dist'/('SFX-'+folder.name+'.zip'),files)

def build(selected,archives=False):
    combined=[]
    # --only controls pack-specific outputs. The shared index must still list
    # all present packs, including any not rebuilt in this invocation.
    for kind in TITLE:
        folder=PACKS/kind
        if not (folder/('ambience.json' if kind in AMBIENCE else 'pack.json')).exists():
            continue
        rows=read_pack(folder)
        combined.extend(rows)
        if kind not in selected:
            continue
        if kind in GENERATED_INDEX:
            (folder/'index.html').write_text(page(rows,True),encoding='utf-8')
        print(kind,len(rows),'events',sum(len(t['files']) for t in rows),'clips')
        if archives:
            make_zip(folder,rows)
    if not combined:
        raise ValueError('No optional packs found')
    combined.extend(core_rows())
    if len({r['id'] for r in combined})!=len(combined):
        raise ValueError('Missing packs or duplicate IDs')
    (ROOT/'examples/packs.html').write_text(page(combined),encoding='utf-8')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archives',action='store_true')
    parser.add_argument('--only',nargs='+',choices=TITLE)
    opts=parser.parse_args()
    build(opts.only or TITLE,opts.archives)
