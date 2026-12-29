"""Edit recorded responses for a wet-only return. Offline. Needs FFmpeg, NumPy and SciPy."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import argparse
import json
import subprocess
import wave

import numpy as np
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent


def render(folder, row):
    src = folder / row['original']
    if sha256(src.read_bytes()).hexdigest() != row['source_sha256']:
        raise ValueError(f'Check preview file {src.name}')
    rate, ch = row['rate'], row['channels']
    raw = subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(src),
                                   '-ar',str(rate),'-ac',str(ch),'-f','f32le','-'])
    x = np.frombuffer(raw, dtype='<f4').reshape((-1,ch))
    start, frames = row['start_frame'], row['frames']
    x = x[start:start+frames]
    if len(x) != frames or not np.isfinite(x).all():
        raise ValueError('Insufficient audio '+src.name)
    # Attenuate rumble and omit the initial pulse. Keep the time of the
    # reflections relative to the dry sound, including the short leading gap.
    y = sosfilt(butter(2, 100, 'highpass', fs=rate, output='sos'),x,axis=0)
    cut, rise = round(row['direct_cut_ms']*.001*rate), round(.003*rate)
    y[:cut] = 0
    y[cut:cut+rise] *= np.linspace(0,1,rise)[:,None]
    fade = round(min(.15*rate,.18*frames))
    y[-fade:] *= np.linspace(1,0,fade)[:,None]
    pcm = np.rint(y*(26000/np.max(np.abs(y)))).astype('<i2')
    stream = BytesIO()
    with wave.open(stream,'wb') as w:
        w.setparams((ch,2,rate,0,'NONE','NONE'))
        w.writeframes(pcm.tobytes())

    # Calibrate a parallel effects bus against equal energy per octave.
    bins = np.fft.rfftfreq(frames,1/rate)
    band = (bins>=100)&(bins<=10000)
    power = np.abs(np.fft.rfft(pcm.astype(float)/32768,axis=0))**2
    rms = np.sqrt(np.average(power[band].mean(axis=1),weights=1/bins[band]))
    # A 90% energy marker describes this particular edited return only.
    energy = np.cumsum((pcm.astype(float)**2).sum(axis=1))
    t90 = int(np.searchsorted(energy,.90*energy[-1]))
    return stream.getvalue(), round(1/rms,9), round(1000*t90/rate)


def build(folder, dest, check):
    def save(file, audio):
        if check:
            if (dest/file).read_bytes()!=audio:
                raise ValueError('Rebuild differs for '+file)
        else:
            (dest/file).write_bytes(audio)

    recordings = json.loads((HERE/'sources.json').read_text(encoding='utf-8'))
    dest.mkdir(parents=True,exist_ok=True)
    rows = {}
    for source in recordings:
        key = source['id']
        if key in rows or not key.isalpha() or Path(source['original']).name != source['original']:
            raise ValueError('Invalid source '+key)
        data, gain, ms = render(folder,source)
        file = 'room_'+key+'.wav'
        save(file,data)
        rows[key] = dict(file=file, sha256=sha256(data).hexdigest(), gain=gain, energy90_ms=ms,
                         changes='HPF 100 Hz, suppress direct pulse, fade out, scale, PCM16 at 48 kHz.',
                         **source)
        print(key, '90% energy at',ms,'ms', 'gain',gain)
    save('rooms.json',(json.dumps(rows,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('masters',type=Path)
    parser.add_argument('--out',type=Path,default=HERE)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    build(args.masters,args.out,args.check)
