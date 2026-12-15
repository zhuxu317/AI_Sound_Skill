"""Prepare game-audio takes and a level-matched listening study. NumPy, SciPy, FFmpeg.
Run with a local, unpacked copy of the archived Prepared SFX Library.
"""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import warnings

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000
SOURCES = {
    "C_28P.wav": "e0934c1d79192d2216db62fdf6ab57bf9d5d585267af367a1cfb21f0972a537d",
    "C_31P.wav": "5c3261c3bdd7657fd07c141f1f683bef06c2e03da475f43f3943f755360a4994",
    "C_34P.wav": "3e85827216dedba12e2685132fa5a656e44d55151ee4369678031e48f319ad4c",
    "C_29P.wav": "d8731d4c9afce639964fbb5a529677e75c6eb316176aee405d6f634707360987",
    "C_36P.wav": "503aa827bf24cdc24bd5de3cdcf13298d418f986a75acec719347a4545160ff9",
    "C_27P.wav": "c61948fe17d7c0e4f4146dff52a70943686fe901da58d14bfe2f097e3a12d70f"
}
# Markers refer to edits in the supplied audio files, not real-world specifications.
CLIPS = [
    ("field_single", "单声 · 短余响", "C_28P", 1.47, [.596, 3.242, 6.005, 9.141]),
    ("field_ring", "单声 · 长余响", "C_31P", 2.36, [.341, 4.404]),
    ("field_short", "连续短段 · 长余响", "C_34P", 2.55, [.729, 5.159, 9.103, 13.553, 17.93, 21.517]),
    ("field_close", "连续短段 · 短余响", "C_29P", 1.83, [1.054, 5.505]),
    ("field_medium", "连续中段", "C_36P", 2.88, [.632, 4.464, 8.54]),
    ("field_long", "连续长段", "C_27P", 2.51, [.254, 5.729]),
]
# The comparison uses listening markers only to schedule copies of the control.
AB = [
    ("短段", "field_short", "field_ring", (0, .0914, .183)),
    ("中段", "field_medium", "field_ring", (0, .0914, .1824, .273, .365, .457, .5495)),
    ("长段", "field_long", "field_single", (0, .0992, .1905, .284, .3775, .4692, .5585, .648, .7396, .8307)),
]

def digest(data):
    return hashlib.sha256(data).hexdigest()

def wav(x):
    if np.max(np.abs(x)) >= 1:
        raise ValueError("Export would clip")
    buf = io.BytesIO()
    wavfile.write(buf, RATE, np.rint(x * 32767).astype('<i2'))
    return buf.getvalue()

def save(path,data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

def meter(ffmpeg, audio):
    s = subprocess.run([ffmpeg,'-nostdin','-hide_banner','-i','pipe:0','-af','ebur128=peak=true',
                        '-f','null','-'], input=wav(audio), capture_output=True, check=True)
    summary = s.stderr.decode().split('Summary:')[-1]
    return [float(re.search(name+r"\s*(-?\d+\.\d+)", summary).group(1)) for name in ('I:', 'Peak:')]

def render(args):
    assets = ROOT/'game-sfx-engineer/assets/core'
    ref = json.loads((assets/'pack.json').read_text())['sources']['prepared']
    with args.archive.open('rb') as f:
        h = hashlib.sha256()
        for piece in iter(lambda: f.read(1024*1024), b''):
            h.update(piece)
        if h.hexdigest() != ref['sha256']:
            raise ValueError("Check source edition before resampling")
    pack = ROOT/'packs/field'
    pack.mkdir(parents=True,exist_ok=True)
    work = args.study
    work.mkdir(parents=True,exist_ok=True)
    ref.update(changes="Contiguous excerpts, edge fades, 48 kHz conversion, gain matching. "
                       "Game pack downmixed to mono with 3 ms before the first clear onset. "
                       "Source peaks can be clipped. "
                       "No internal splices or added layers in these excerpts.")
    events, published, stereo, records = {}, {}, {}, {}
    sustained, sustained_sources = [], []
    for key, label, stem, duration, starts in CLIPS:
        f, = args.directory.rglob(stem+'.wav')
        published[f.name] = digest(f.read_bytes())
        if published[f.name] != SOURCES[f.name]:
            raise ValueError(f"Unexpected source audio in {f.name}")
        with warnings.catch_warnings():
            warnings.simplefilter("ignore",wavfile.WavFileWarning)
            rate, pcm = wavfile.read(f)
        if rate != 96000 or pcm.dtype != np.int32 or pcm.shape[1] != 2:
            raise ValueError(f"Unexpected audio format in {f.name}")
        item = dict(label=label, group='field',tags=['游戏枪声','实录','枪声','recording','shot',label],
                    sources=['field-cc0'],originals=[],files=[],sha256=[],gain=.78,pitch=0,
                    voices=3,priority=5,cooldown=.048)
        for i,start in enumerate(starts,1):
            frame=round(start*rate)
            chunk = pcm[frame:frame+round(duration*rate)]
            assert len(chunk)==round(duration*rate)
            x = resample_poly(chunk.astype(np.float64)/2**31,1,2,axis=0)
            for edge, size in [(x,.004),(x[::-1],.115)]:
                n=round(RATE*size)
                edge[:n]*=np.sin(np.linspace(0,np.pi/2,n)[:,None])**2
            x *= .63/np.max(np.abs(x))
            m = x.mean(axis=1)
            cut = max(0, int(np.flatnonzero(np.abs(m)>.06*np.max(np.abs(m)))[0])-round(.003*RATE))
            m = m[cut:]
            m[:48] *= np.linspace(0,1,48)
            m *= .65/np.max(np.abs(m))
            fn=f'{key}-{i:02d}.wav'
            result=wav(m)
            (pack/fn).write_bytes(result)
            item['files'].append(fn)
            segment=f'{f.name} @ {start:.3f}–{start+duration:.3f}s'
            item['originals'].append(f'{segment}, trim {cut} leading frames at 48 kHz')
            item['sha256'].append(digest(result))
            if key == "field_long":
                sustained.append(x)
                sustained_sources.append(segment)
            if i==1:
                stereo[key]=x
                records[key]={'title':label,'source':segment}
        events[key]=item
    ref['original_sha256']=published
    save(pack/'pack.json',dict(sources={'field-cc0':ref},events=events))

    cases = []
    reel = np.zeros((18*RATE,2))
    for j,(title,b,a,markers) in enumerate(AB):
        recording = stereo[b]
        repeat = np.zeros_like(recording)
        for t in markers:
            offset=round(t*RATE)
            size=min(len(repeat)-offset,len(stereo[a]))
            repeat[offset:offset+size]+=stereo[a][:size]
        repeat[-4800:]*=np.linspace(1,0,4800)[:,None]
        repeat *= .63/np.max(np.abs(repeat))
        pair=[repeat,recording]
        levels=[meter(args.ffmpeg,x) for x in pair]
        target=min([-24.0]+[loudness-peak-2.5 for loudness,peak in levels])
        case={'title':title,'control':records[a]['source'],'excerpt':records[b]['source']}
        for k,(x,(loudness,_)) in enumerate(zip(pair,levels)):
            y=x*10**((target-loudness)/20)
            level,peak=meter(args.ffmpeg,y)
            name=f'case-{j+1}-{"a" if not k else "b"}.wav'
            data=wav(y)
            (work/name).write_bytes(data)
            case['B' if k else 'A']=dict(file=name,lufs=level,peak=peak,sha256=digest(data))
            ix=round((6*j+3*k+.055)*RATE)
            reel[ix:ix+len(y)]=y
        print(title,case['A']['lufs'],case['B']['lufs'],case['A']['peak'],case['B']['peak'])
        assert abs(case['A']['lufs']-case['B']['lufs'])<.31
        cases.append(case)
    (work/'continuous-ab.wav').write_bytes(wav(reel))
    (work/'single.wav').write_bytes(wav(stereo['field_single']))
    save(work/'study.json',dict(source=ref,cases=cases,single=records['field_single']))
    # Keep the comparison clips intact. A separate loop file for the
    # interactive control joins two real takes during low-level transitions.
    first, second = sustained
    blend=round(.012*RATE)
    cut1, cut2 = round(.799*RATE), round(.88*RATE)
    loop_start = round(.264*RATE)
    join = round(.065*RATE)
    loop_end = cut1 + cut2 - join
    loop = np.concatenate([first[:cut1],second[join:cut2],second[round(.976*RATE):]])
    phase = np.linspace(0, np.pi/2, blend)[:, None]
    for end, src, offset in [(cut1,second,join),(loop_end,first,loop_start)]:
        loop[end-blend:end] = loop[end-blend:end]*np.cos(phase)+src[offset-blend:offset]*np.sin(phase)
    fn=pack/'dynamic.wav'
    fn.write_bytes(wav(loop))
    config = dict(file=fn.name,loopStart=loop_start/RATE,loopEnd=loop_end/RATE,
                  tailStart=loop_end/RATE,fade=.012,
                  exits=[.068,.163,.257,.349,.444,.533,.624,.713,.799,
                         .889,.980,1.071,1.162,1.253,1.345,1.435,1.526,1.614],
                  originals=sustained_sources,sha256=digest(fn.read_bytes()),
                  changes="Edited sustain loop for interactive playback only. Two takes crossfaded, exit tail from second take.")
    save(pack/'loop.json',config)
    names=['single.wav','continuous-ab.wav']+[c[k]['file'] for c in cases for k in 'AB']
    clips={k:base64.b64encode((work/k).read_bytes()).decode('ascii') for k in names}
    clips[fn.name]=base64.b64encode(fn.read_bytes()).decode('ascii')
    bank=json.dumps(dict(cases=cases,clips=clips,timing=config),ensure_ascii=True).replace('<',r'\u003c')
    page=(ROOT/'tools/templates/field.html.in').read_text(encoding='utf-8')
    page=page.replace('__CODE_LICENSE__',(ROOT/'LICENSE').read_text(encoding='utf-8'))
    page=page.replace('__BANK__',bank).replace('__HOLD_CODE__',(pack/'hold.js').read_text())
    (ROOT/'examples/field.html').write_text(page,encoding='utf-8')
    print('Mono takes:', sum(len(e['files']) for e in events.values()))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path)
    parser.add_argument('directory',type=Path)
    parser.add_argument('--study',type=Path,default=ROOT/'dist/field')
    parser.add_argument('--ffmpeg',default='ffmpeg')
    render(parser.parse_args())
