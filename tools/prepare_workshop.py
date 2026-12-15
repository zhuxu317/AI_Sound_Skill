"""Build an optional, separately licensed workshop pack and its audition reel.

Run with the official sow-blacksmith-ed1-oneshots.zip, NumPy and SciPy.
The archive and original 96 kHz recordings are not included in the repository.
"""
from argparse import ArgumentParser
from hashlib import sha256
import io
import json
from pathlib import Path
import wave
from zipfile import ZipFile

import numpy as np
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000
FOLDER = "sow-blacksmith-ed1-oneshots"
DIGEST = "87fef6be883b27d8827e641b425629e47af0af71278dda8b91fcdc2d553035dc"
SOURCE = dict(
    title="Sound of Work: Blacksmith edition 1 Oneshots",
    author="Eero Yli-Vakkuri & Jesse Sipola / Ore.e Refineries",
    url="https://oree.storijapan.net/praxis/sound-of-work/",
    license="Ore.e COOL 1.0 and author grant in 0_sow-blacksmith-ed1-oneshots.txt",
    license_url="https://oree.storijapan.net/cool/",
    archive="https://oree.storijapan.net/media/sound-of-work/audio/sow-blacksmith-ed1-oneshots.zip",
    sha256=DIGEST, original_format="96 kHz PCM24, mono or two channels",
    changes="Selected individual recordings. Downmixed, resampled, trimmed, levelled and faded to 48 kHz mono PCM16."
)
# Prefix matches must be unique within a source folder.
SPEC = {
    "anvil": ("铁砧敲击", "metal hammer ring 金属 锻造", "anvil", ["01_", "03_", "05_"]),
    "steel": ("钢材敲击", "plate clang steel 金属 钢板", "anvil", ["7_", "10_", "13_lokomo-125kg-cold_3-", "13_lokomo-125kg-cold_3b-"]),
    "forge": ("热锻敲击", "hot metal forging 铸造 锤击", "anvil", ["16_", "18_", "19_"]),
    "pulley": ("滑轮铁链", "chain ratchet 链条", "misc/chain-pulley", ["199_chain-pulley-750kg_2-", "199_chain-pulley-750kg_3-"]),
    "pressure": ("气压释放", "air hiss pneumatic 泄压 气动", "misc/hose", ["176_", "177_", "178_hose_1-"]),
    "motor_end": ("电机停转", "machine spin down 停机 机械", "angle-grinder", ["65_", "69_", "74_"]),
    "furnace": ("炉火燃起", "flame fire furnace 火焰", "gas-furnace", ["32_", "33_", "35_"]),
}


def convert(raw):
    with wave.open(io.BytesIO(raw)) as reader:
        params = reader.getparams()
        if params.nchannels not in (1,2) or (params.sampwidth, params.framerate) != (3,96000):
            raise ValueError("Unexpected original format")
        audio = reader.readframes(params.nframes)
    a = np.frombuffer(audio, dtype=np.uint8).reshape(-1,params.nchannels,3).astype(np.int32)
    q = a[:,:,0] + (a[:,:,1]<<8) + (a[:,:,2]<<16)
    x = ((q ^ 0x800000) - 0x800000).mean(axis=1) / 8388608
    x = resample_poly(x, 1, 2)
    start = max(0, np.flatnonzero(abs(x) >= abs(x).max()*.065)[0] - 96)
    x = x[start:]
    x[:14] *= np.sin(np.linspace(0,np.pi/2,14))**2
    x[-1920:] *= np.cos(np.linspace(0,np.pi/2,1920))**2
    x *= min(.70 / abs(x).max(), .105 / np.sqrt(np.mean(x*x)))
    return x


def write(path, x):
    with wave.open(str(path), "wb") as f:
        f.setparams((1,2,RATE,0,"NONE","NONE"))
        f.writeframes(np.rint(x * 32767).astype("<i2").tobytes())


def build(src, out, preview):
    if sha256(src.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Check the source archive and grant before proceeding")
    events, clips = {}, {}
    with ZipFile(src) as archive:
        terms = archive.read(f"{FOLDER}/0_{FOLDER}.txt").decode()
        if "share and remix" not in terms or "commercial projects" not in terms:
            raise ValueError("Check updated author terms")
        for key, (label,tags,subfolder,prefixes) in SPEC.items():
            originals, files, takes = [], [], []
            for i,prefix in enumerate(prefixes,1):
                name, = [s for s in archive.namelist() if s.startswith(f"{FOLDER}/{subfolder}/{prefix}") and s.endswith(".wav")]
                originals.append(name)
                files.append(f"{key}-{i:02d}.wav")
                takes.append(convert(archive.read(name)))
            clips[key] = takes
            events[key] = dict(label=label, group="workshop", tags=tags.split(), sources=["oree-sow"],
                               originals=originals, files=files, gain=.66, pitch=.018, priority=2,
                               voices=4, cooldown=.037)
    out.mkdir(parents=True, exist_ok=True)
    for key, takes in clips.items():
        for name, x in zip(events[key]["files"], takes):
            write(out/name,x)
    (out/"pack.json").write_text(json.dumps(dict(sources={"oree-sow": SOURCE},events=events),
                                             ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    # Keep audible room between individual one-shots. No synthetic reverb or pitch shift.
    reel = np.zeros(10*RATE)
    for time, key, variant in [(.10,"anvil",0),(.95,"anvil",2),(1.84,"steel",0),(2.67,"steel",2),
                               (3.60,"forge",0),(4.52,"pulley",0),(5.37,"pressure",0),(6.40,"motor_end",1)]:
        y = clips[key][variant]
        i = round(time*RATE)
        reel[i:i+len(y)] += y
    write(preview,reel * 10**(-4.5/20))
    print(len(events), "events,", sum(map(len,clips.values())), "takes at 48 kHz")


if __name__ == "__main__":
    cli=ArgumentParser(description=__doc__)
    cli.add_argument("archive",type=Path)
    cli.add_argument("--out",type=Path,default=ROOT/"game-sfx-engineer/optional/workshop")
    cli.add_argument("--preview",type=Path,default=ROOT/"examples/workshop.wav")
    args=cli.parse_args()
    build(args.archive,args.out,args.preview)
