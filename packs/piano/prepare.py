"""Rebuild the selected Meta Piano velocity layers from verified local Opus copies."""
import argparse
from hashlib import sha256
import io
import json
from pathlib import Path
import subprocess
import wave

import numpy as np


HERE = Path(__file__).resolve().parent
NOTES = ('C4', 'G4', 'D5', 'E5', 'G5')
LAYERS = [('pp', '很轻', 1, 31, -31), ('mp', '稍轻', 32, 63, -26),
          ('mf', '稍强', 64, 95, -21), ('ff', '很强', 96, 127, -16.5)]
RATE = 48000


def checked(path, digest):
    raw = path.read_bytes()
    if sha256(raw).hexdigest() != digest:
        raise ValueError('Check original '+path.name)
    return raw


def render(raw, target, ffmpeg):
    decoded = subprocess.run([ffmpeg, '-v', 'error', '-nostdin', '-xerror', '-i', 'pipe:0',
                              '-af', 'highpass=f=85', '-ar', str(RATE), '-ac', '1',
                              '-f', 'f32le', 'pipe:1'], input=raw, check=True, stdout=subprocess.PIPE)
    x = np.frombuffer(decoded.stdout, '<f4').astype('float64')
    if not RATE < len(x) <= RATE*15 or not np.all(np.isfinite(x)) or not np.any(x):
        raise ValueError('Invalid piano recording')
    level = np.sqrt(np.mean(x[:RATE//4]**2))
    gain = min(10**(10/20), .68/np.max(np.abs(x)), 10**(target/20)/level)
    x *= gain
    x[:16] *= np.linspace(0, 1, 16)
    x[-7200:] *= np.linspace(1, 0, 7200)
    pcm = np.rint(x*32767).astype('<i2')
    out = io.BytesIO()
    with wave.open(out, 'wb') as w:
        w.setparams((1, 2, RATE, 0, 'NONE', 'NONE'))
        w.writeframes(pcm.tobytes())
    return out.getvalue(), len(pcm), round(float(20*np.log10(gain)), 4)


def build(src, out, ffmpeg):
    spec = json.loads((HERE/'sources.json').read_text(encoding='utf-8'))
    evidence = {k: checked(src/k, v) for k, v in spec['evidence'].items()}
    manifest = json.loads(evidence['manifest.json'])
    if (manifest['id'] != 'meta-piano' or manifest['license'] != spec['license']
            or spec['license'] != 'CC0-1.0' or b'CC0 1.0 Universal' not in evidence['LICENSE']):
        raise ValueError('Check the instrument-specific license')
    originals = {r['file'] for r in manifest['samples']}
    hashes = spec['original_sha256']
    url = spec['repository']+'/tree/'+spec['commit']+'/'+spec['folder']
    source = dict(title='Meta Piano', author=spec['author'], url=url, license=spec['license'],
                  license_url=spec['license_url'], original_sha256=hashes,
                  changes='Full Opus notes, 85 Hz high-pass, gain by velocity layer, '
                          '16-frame attack ramp, 150 ms final fade. Mono PCM16 at 48 kHz.')
    events, audio, edits = {}, {}, []
    for note in NOTES:
        for i, (layer, text, low, high, target) in enumerate(LAYERS, 1):
            key = 'piano_'+note.lower()+'_'+layer
            name = f'INSPiano_Vel{i:02d}_{note}_01.ogg'
            if Path(name).with_suffix('.wav').name not in originals:
                raise ValueError('Unknown sample '+name)
            data, frames, gain = render(checked(src/'ogg'/name, hashes[name]), target, ffmpeg)
            file = key+'-01.wav'
            audio[file] = data
            digest = sha256(data).hexdigest()
            events[key] = dict(label=f'钢琴 {note} · {text}', group='piano',
                               tags=[text, '钢琴', '力度', 'piano', 'velocity', note, layer,
                                     '拾取', '连击', '解锁', 'pickup', 'reward', 'combo'],
                               sources=['meta-piano'], originals=[name], files=[file], sha256=[digest],
                               gain=.65, pitch=0, voices=3, cooldown=.045, priority=2)
            edits.append(dict(file=file, original=name, frames=frames, gain_db=gain,
                              velocity=[low, high], source_sha256=hashes[name], wav_sha256=digest))
    if len({e['original'] for e in edits}) != len(hashes) or len(set(hashes.values())) != len(edits):
        raise ValueError('Check distinct sources')
    out.mkdir(parents=True, exist_ok=True)
    for file, data in audio.items():
        (out/file).write_bytes(data)
    bank = dict(sources={'meta-piano': source}, events=events)
    for file, value in [('pack.json', bank), ('edits.json', edits)]:
        (out/file).write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(len(audio), 'notes / layers,', sum(e['frames'] for e in edits)/RATE, 'seconds')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('src', type=Path, help='Meta Piano source directory including ogg/')
    cli.add_argument('--out', type=Path, default=HERE)
    cli.add_argument('--ffmpeg', default='ffmpeg')
    args = cli.parse_args()
    build(args.src, args.out, args.ffmpeg)
