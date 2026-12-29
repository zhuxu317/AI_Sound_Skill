"""Rebuild the sports pack from local, digest-pinned sources. Python 3, NumPy, FFmpeg."""
import hashlib, json, os, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
RATE = 48000

def digest(data):
    return hashlib.sha256(data).hexdigest()

def write(name, data):
    (ROOT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

# Frequency (Hz) and boost (dB) for the first milliseconds of contact.
# Preserve floor resonance, add upper harmonics on small speakers and
# keep the snap of the strings separate from the softer rally contacts.
CURVES = {
    'basket': [(40,-8),(90,-2),(185,5),(330,5),(750,0),(2450,6),(6000,3),(12000,0)],
    'soccer': [(45,-9),(120,1),(225,5),(440,1),(960,-1),(2500,4),(6300,3),(12000,0)],
    'tennis': [(140,-12),(320,1),(920,-2),(1850,3),(3500,10),(5600,9),(9800,3)],
    'ping':   [(200,-12),(670,0),(1190,-1),(1950,3),(3550,6),(5900,5),(9500,1)]
}

def impact(y, kind):
    # Shape the recorded attack, with zero padding to prevent circular echoes.
    size=1 << (len(y)+2047).bit_length()
    freq=np.fft.rfftfreq(size,1/RATE)
    def eq(signal, points):
        db=np.interp(freq,*zip(*points))
        return np.fft.irfft(np.fft.rfft(signal,size)*10**(db/20),size)[:len(y)]
    t=np.arange(len(y))/RATE
    balls=kind in ('basket','soccer')
    dry=eq(y,CURVES[kind])
    dry/=np.max(abs(dry))
    # Parallel soft clipping raises the density of a very brief contact,
    # while the clean path keeps the leading edge. Never use a test tone.
    punch=.48*dry+.52*np.tanh((2.65 if balls else 3.5)*dry)
    if balls:
        body=eq(dry,[(50,-15),(100,0),(230,1),(360,-3),(570,-32)])
        # Short, filtered floor/body response excited by this hit only.
        # The lag follows the strongest low mode of the impact.
        hz=95+np.argmax(abs(np.fft.rfft(body[:2400],RATE))[95:200])
        decay=(.44,.28,.17,.10,.055) if kind=='basket' else (.63,.48,.35,.25,.17,.11,.068)
        for n,g in enumerate(decay,1):
            d=round(n*RATE/hz)
            punch[d:]+=body[:-d]*g
        if kind=='soccer':
            # Reduce crest differences between the boot click and the air cavity.
            punch=.5*punch+.56*np.tanh(2.7*punch)
        punch*=.6+.4*np.exp(-t/.086)
    else:
        punch*=.72+.28*np.exp(-t/.034)
    dry=punch.copy()
    for lag,gain in ((.014,.155),(.023,-.116),(.037,.086),(.058,.069),(.083,-.044)):
        d=round(lag*RATE)
        punch[d:]+=dry[:-d]*gain
    # Leave headroom for inter-sample peaks. Keep original onset time.
    punch[:45]*=np.linspace(0,1,45)
    punch[-960:]*=np.linspace(1,0,960)
    spectrum=np.fft.rfft(punch)
    if len(punch)%2==0:spectrum[-1]*=.5
    true_peak=max(abs(np.fft.irfft(spectrum,4*len(punch))))*4
    return punch*(.82/true_peak)

def build(srcdir):
    spec=json.loads((ROOT/'selection.json').read_text(encoding='utf8'))
    bank={'sources':spec['sources'],'events':{}}
    edits=[]
    audio={}
    for uid,source in spec['sources'].items():
        path=srcdir/source['original']
        if source['license']!='CC0-1.0' or digest(path.read_bytes())!=source['sha256']:
            raise ValueError('Source changed. Recheck '+str(path))
        raw=subprocess.check_output([os.getenv('FFMPEG','ffmpeg'),'-v','error','-i',str(path),'-vn',
            '-af','highpass=f=54,lowpass=f=15500','-ac','1','-ar',str(RATE),'-f','f32le','-'])
        audio[uid]=np.frombuffer(raw,dtype='<f4')
    for key,row in spec['events'].items():
        uid=row['source']
        source=spec['sources'][uid]
        x=audio[uid]
        e=bank['events'][key]=dict(label=row['label'],group='sports',tags=row['tags'],files=[],sources=[uid],
            originals=[],sha256=[],gain=row['gain'],pitch=.016 if len(row['peaks'])>1 else 0,
            voices=4,cooldown=.034,priority=5)
        for i,t in enumerate(row['peaks'],1):
            # Locate the attack in a small neighborhood, independently for each take.
            center=round(t*RATE)
            lo=max(0,center-int(RATE*(.036 if 'impact' in row else .080)))
            probe=abs(x[lo:center+int(RATE*.028)])
            onset=lo+int(np.flatnonzero(probe>=.112*probe.max())[0])
            start=max(0,onset-114)
            end=min(len(x),start+round(RATE*row['length']))
            y=x[start:end].astype('float64')
            y[:43]*=np.linspace(0,1,43)
            tail=min(round(RATE*.075),len(y)//5)
            y[-tail:]*=np.cos(np.linspace(0,np.pi/2,tail))**2
            # Cap peaks, preserving the transient of each isolated strike.
            rms=np.sqrt(np.mean(y[:int(.14*RATE)]**2))
            if 'impact' in row:
                y=impact(y,row['impact'])
            else:
                y*=min(.78/max(abs(y)),.147/rms)
            pcm=np.rint(y*32767).astype('<i2').tobytes()
            name=f'{key}-{i:02d}.wav'
            if not 0<len(y)<=15*RATE or not any(pcm):raise ValueError(name)
            with wave.open(str(ROOT/name),'wb') as w:
                w.setparams((1,2,RATE,0,'NONE','not compressed'))
                w.writeframes(pcm)
            sha=digest((ROOT/name).read_bytes())
            edits.append(dict(file=name,source=uid,original=source['original'],source_sha256=source['sha256'],
                start_frame=start,end_frame=end,rate=RATE,pcm_sha256=digest(pcm),wav_sha256=sha))
            if 'impact' in row:edits[-1]['impact']=row['impact']
            e['files'].append(name)
            e['sha256'].append(sha)
            e['originals'].append(f"{source['original']} @ {start/RATE:.6f}-{end/RATE:.6f} s")
    write('pack.json',bank)
    write('edits.json',edits)
    print(len(edits),'WAVs')
if __name__=='__main__':
    build(Path(sys.argv[1]))
