"""Rebuild the action clips from local WAV masters. Requires NumPy and SciPy."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import wave

import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent


def fade(a, b):
    # Normalize the two weights for the correlation of these particular windows.
    # Aligned periodic material needs less gain than unrelated noise.
    t = np.linspace(0, 1, len(a))
    weight = t*t*(3-2*t)
    rho = np.mean(a*b) / np.sqrt(np.mean(a*a)*np.mean(b*b))
    power = 1-2*weight*(1-weight)*(1-np.clip(rho, 0, 1))
    return (a*(1-weight)+b*weight)/np.sqrt(power)


def render(path, row):
    if sha256(path.read_bytes()).hexdigest() != row['source_sha256']:
        raise ValueError('Unexpected master '+path.name)
    rate, data = wavfile.read(path)
    if (rate != row['sample_rate'] or data.dtype.kind != 'i' or
            (data.shape[1] if data.ndim == 2 else 1) != row['channels']):
        raise ValueError('Check encoding '+path.name)
    x = data.astype(np.float64) / (1 << (data.dtype.itemsize*8-1))
    if x.ndim == 2:
        x = x.mean(axis=1)
    f = row['frames']
    a, b = f['trim_start'], f['trim_end']
    left, right = f['loop_start'], f['loop_end']
    tail, n = f['release_start'], f['crossfade']
    if not (0 <= a <= f['action_start'] < f['stable_start'] <= left < left+2*n < right
            <= f['stable_end'] <= tail < tail+n <= f['release_action'] < b <= len(x)):
        raise ValueError('Check edit points '+path.name)

    # First crossfade ends on the sample immediately before loopStart. The
    # second starts on that exact successor so linear playback also works.
    edited = np.concatenate((x[a:right-n], fade(x[right-n:right], x[left:left+n]),
                             fade(x[left+n:left+2*n], x[tail:tail+n]), x[tail+n:b]))
    if len(edited) > 15*rate:
        raise ValueError('Edit exceeds 15 s '+path.name)
    edited -= np.mean(edited)
    intro = min(f['action_start']-a, round(rate*.004))
    outro = min(b-f['release_action'], round(rate*.065))
    if intro:
        edited[:intro] *= np.linspace(0,1,intro)
    edited[-outro:] *= np.linspace(1,0,outro)
    body = edited[left+n-a:right-a]
    if np.std(body) < 1e-6:
        raise ValueError('Silent loop '+path.name)
    gain = min(10**(-24/20)/np.std(body), 10**(-4/20)/np.max(np.abs(edited)))
    pcm = np.rint(edited*gain*32768).astype('<i2').tobytes()
    stream = BytesIO()
    with wave.open(stream, 'wb') as w:
        w.setparams((1, 2, rate, 0, 'NONE', 'NONE'))
        w.writeframes(pcm)
    points = dict(loopStart=(left+n-a)/rate, loopEnd=(right-a)/rate,
                  tailStart=(right-a)/rate, fade=n/rate)
    return stream.getvalue(), points


def build(source_dir, output, check):
    def save(name, data):
        if check:
            if (output/name).read_bytes() != data:
                raise ValueError('Rebuild differs for '+name)
        else:
            (output/name).write_bytes(data)

    sources, events = {}, {}
    output.mkdir(parents=True, exist_ok=True)
    for row in json.loads((HERE/'sources.json').read_text(encoding='utf-8')):
        key, name = row['id'], row['file']
        if Path(name).name != name or not name.endswith('.wav') or key in events or not key.isidentifier():
            raise ValueError('Check master name or ID '+key)
        if row['license'] != 'CC0-1.0':
            raise ValueError('Review license for '+key)
        wav, points = render(source_dir/name, row)
        source = 'src_'+key
        fields = ('title','author','license','license_url','license_page')
        sources[source] = dict({k:row[k] for k in fields}, url=row['source'], sha256=row['source_sha256'],
                               changes='Mono PCM16, level and edge fades. Recorded start, crossfaded loop and ending.')
        filename = key+'-01.wav'
        f = row['frames']
        original = (row['download'].rsplit('/',1)[-1] + ' @ ' +
                    f"{f['trim_start']}–{f['loop_end']}, {f['release_start']}–{f['trim_end']} frames")
        events[key] = dict(label=row['label'], group='held', tags=row['tags'], gain=0.93,
                           pitch=0, voices=1, cooldown=0.04, priority=4, sustain=points,
                           sources=[source], originals=[original], files=[filename],
                           sha256=[sha256(wav).hexdigest()])
        save(filename, wav)
    data = json.dumps(dict(sources=sources,events=events), ensure_ascii=False, indent=2, allow_nan=False)
    save('pack.json', (data+'\n').encode('utf-8'))
    print('Verified' if check else 'Rendered', len(events), 'recorded actions')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('masters', type=Path)
    parser.add_argument('--out', type=Path, default=HERE)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    build(args.masters, args.out, args.check)
