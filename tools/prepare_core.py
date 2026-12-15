"""Rebuild the core one-shots from local CC0 archives. Requires NumPy and SciPy.

Pass tinysized.zip and the directory containing the extracted Prepared SFX Library.
Only maintainers rebuilding the checked-in sounds need these dependencies.
"""
from argparse import ArgumentParser
from functools import lru_cache
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import warnings
from zipfile import ZipFile

import numpy as np
from scipy import signal
from scipy.io import wavfile

RATE = 44100
ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "game-sfx-engineer/assets/core"
CC0 = {"license": "CC0-1.0", "license_url": "https://creativecommons.org/publicdomain/zero/1.0/"}
SOURCES = {
    "tinysized": dict(CC0, title="Fantasy Sound Effects (Tinysized SFX)", author="Vehicle / Jan Schupke",
        url="https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx",
        archive="tinysized.zip", sha256="7f00e2b1dae15e68db0e1d6096767f03755e9e7c247128afc3e935e63774d7db",
        changes="Excerpted, downmixed, filtered, layered, time-scaled, faded and levelled. Files under sfx-cc0/."),
    "prepared": dict(CC0, title="The Free Firearm Sound Library",
        author="Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney",
        url="https://opengameart.org/node/21826",
        archive="Prepared SFX Library.7z", sha256="cc1ab5a99a0a365105c7c5dd783f4b0b1fe90938114d3ceec53856bfe005f7d6",
        changes="Short excerpts, downmixed and layered with other takes, filtered, resampled, faded and levelled. Offsets in seconds.")
}
# Per-event mix, not a target loudness for every individual clip.
CATALOG = {
    "shot": ("枪声", "impact"), "metal": ("刀剑碰撞", "impact"), "swing": ("破风", "impact"),
    "step": ("泥土脚步", "steps"), "pickup": ("金币拾取", "loot"), "ui": ("机械按键", "interface"),
    "water": ("水滴", "room"), "boom": ("爆炸", "impact"),
}
SETTINGS = {
    "shot": ("gunshot shot report 枪声 射击 连发", .88, .021, 7, .028, 4),
    "metal": ("clash sword metal parry steel 金属 碰撞 刀剑 格挡 打铁", .79, .028, 5, .038, 4),
    "swing": ("swing whoosh swipe 挥动 挥剑 破风", .57, .038, 3, .055, 2),
    "step": ("footstep boots dirt walk run 脚步 鞋底 走路 泥土", .50, .031, 3, .060, 1),
    "pickup": ("coin collect reward 拾取 金币 奖励", .60, .015, 3, .050, 3),
    "ui": ("button click menu switch 确认 按键 点击 菜单", .60, .006, 2, .042, 3),
    "water": ("water drop drip 水滴 滴水", .84, .036, 4, .042, 1),
    "boom": ("boom explosion rumble debris 爆炸 轰鸣 碎屑", .87, .032, 3, .090, 4),
}


def load(file):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", wavfile.WavFileWarning)
        rate, samples = wavfile.read(file)
    data = samples.reshape(len(samples), -1).mean(axis=1, dtype=np.float64)
    if samples.dtype.kind == "i":
        data /= 2 ** (samples.dtype.itemsize * 8 - 1)
    return rate, data


def unit(x):
    return x / np.max(abs(x))


def filt(x, hz, kind="lowpass"):
    return signal.sosfilt(signal.butter(2, hz, btype=kind, fs=RATE, output="sos"), x)


def envelope(x, fade_in=.0009, fade_out=.022):
    result = x.copy()
    for ramp, sec in ((result, fade_in), (result[::-1], fade_out)):
        n = min(len(x) // 2, round(sec * RATE))
        ramp[:n] *= np.sin(np.linspace(0, np.pi / 2, n))**2
    return result


def mix(length, *layers):
    out = np.zeros(round(length * RATE))
    for start, gain, x in layers:
        i = round(start * RATE)
        n = min(len(out) - i, len(x))
        if n > 0:
            out[i:i+n] += gain * x[:n]
    return out


def build(archive, prepared, dest):
    if sha256(archive.read_bytes()).hexdigest() != SOURCES["tinysized"]["sha256"]:
        raise ValueError("Check the Tinysized archive version and licence before rebuilding.")
    tiny = ZipFile(archive)
    prepared_paths = {f.stem: f for f in prepared.rglob("*.wav")}
    events = {}
    originals = []

    @lru_cache(maxsize=30)
    def source(name):
        if name.endswith("P"):
            return load(prepared_paths[name])
        return load(BytesIO(tiny.read("sfx-cc0/" + name + ".wav")))

    def take(name, start=0, length=1, speed=1, threshold=.043, pre=.002):
        sr, data = source(name)
        x = data[round(start*sr):round((start+length)*sr)]
        indices = np.flatnonzero(abs(x) >= threshold * np.max(abs(x)))
        x = x[max(0, int(indices[0] - pre*sr)):]
        originals.append(f"{name}.wav @ {start:g}–{start+length:g}s" if start else name + ".wav")
        x = signal.resample_poly(x, RATE, round(sr*speed))
        return envelope(unit(filt(x, 36, "highpass")), fade_in=min(.001, pre/2))

    def save(key, x, drive=1.25, fade=.04):
        tags, gain, pitch, voices, cooldown, priority = SETTINGS[key]
        item = events.setdefault(key, dict(tags=tags.split(), files=[], originals=[], sources=[],
                                          gain=gain, pitch=pitch, voices=voices,
                                          cooldown=cooldown, priority=priority))
        for ref in originals:
            sid = "prepared" if "P.wav" in ref else "tinysized"
            if sid not in item["sources"]:
                item["sources"].append(sid)
        # Soft peak control preserves the initial edge. Keep extra headroom for sums.
        y = np.tanh(drive * unit(x))
        y = unit(envelope(filt(y, 28, "highpass"), .00065, fade))
        # Tame unusually dense takes, keeping the 3 dB peak margin on the rest.
        ceiling = {"water": .084, "metal": .218, "boom": .265}.get(key, 1)
        y *= min(1, ceiling / np.mean(y[:round(.15*RATE)]**2)**.5)
        name = f"{key}-{len(item['files'])+1:02d}.wav"
        wavfile.write(dest / name, RATE, np.rint(y * 23197).astype("<i2"))
        item["files"].append(name)
        item["originals"].append(" + ".join(originals))
        originals.clear()

    dest.mkdir(parents=True, exist_ok=True)
    for i, t in enumerate([.56, 3.20, 5.96, 9.10]):
        direct = take("C_28P", t, .65, [.93, .95, .92, .94][i])
        room = take("L_17P", [.55, 4.32][i % 2], .94, [.90, .87, .92, .89][i])
        low = take("D_24P", [3.85, .50][i // 2], .48, .60)
        body = filt(low, 340)
        save("shot", mix(.76, (0, .98, direct), (.002, .55, unit(body)),
                         (.008, .34, room), (.044, .09, filt(direct, 3300))), 1.48, .14)

    for i, number in enumerate([1, 2, 4, 5]):
        ring = take(f"sword-clash-0{number}", speed=[.88, .90, .86, .89][i])
        ring = .62 * ring + .38 * filt(ring, 6800)
        plate = take("metal-hammer-hit-0" + str(1+i%2), speed=[.71, .76, .74, .70][i])
        knock = take("drawer-close-01", .10, .20, speed=.84)
        save("metal", mix(.77, (0, 1, ring), (.001, .29, plate), (.004, .4, filt(knock, 690)),
                          (.029, .09, filt(ring, 5100))), 1.65, .13)

    for i in range(4):
        a = take("tube-plastic-whoosh-0" + str(1+i%2), speed=[.71, .83, .79, .74][i], pre=.008)
        b = take("tin-whistle-whoosh-0" + str(1+i//2), speed=.74+.04*i, pre=.008)
        save("swing", mix(.32, (0, .84, a), (.033 + i*.006, .44, b)), 1.05)

    for i, (name, start) in enumerate([("soil-steps-01", .13), ("mud-steps-04", .17),
                                       ("soil-steps-01", .74), ("mud-steps-04", .84)]):
        soil = take(name, start, .31, [.89, .96, .94, .88][i])
        boot = take("boots-leather-" + ("step" if i % 2 == 0 else "jump") + "-01",
                    speed=[.91, .98, .97, .93][i])
        save("step", mix(.315, (0, .77, boot), (.012 + .005*i, .58, soil)), 1.42)

    for i, t in enumerate([.23, .44, .82]):
        coin = take("coinflip-01", speed=[1, .98, 1.015][i])
        chain = take("coins-shake-01", t, .17)
        save("pickup", mix(.24, (0, .8, coin), (.039 + .004*i, .57, chain)))
    for i, t in enumerate([.04, .25, .145]):
        click = take("scissors-close-01", speed=[.94, .89, .91][i])
        latch = take("handcuffs-metal-lock-0" + str(1 + i//2), t, .11)
        save("ui", mix(.103, (0, 1, click), (.014, .35, filt(latch, 3800))), 1.1, .02)
    for i in range(1, 4):
        save("water", take(f"water-drop-0{i}")[:round(.38*RATE)], 1.08)
    for i, t in enumerate([1.08, 6.05, 10.68]):
        attack = take("M_26P", t, 1.32, [.74, .68, .72][i])
        bed = take("N_26P", [.74, 4.52, 7.89][i], 1.38, [.34, .31, .33][i])
        rng = np.random.default_rng(714+i)
        time = np.arange(round(1.66*RATE))/RATE
        rumble = unit(filt(rng.normal(size=len(time)), [41, 153], "bandpass"))
        rumble *= np.exp(-3.4*time) * (1-np.exp(-90*time))
        debris = [(at, .12/(1+j), take("wood-twigs-break-01", speed=.73+.08*j))
                  for j, at in enumerate([.17+i*.01, .44, .72])]
        save("boom", mix(1.66, (0, .84, attack), (.009, .79, filt(bed, 1200)), (0, 1.16, rumble),
                         (.086, .22, filt(attack, 780)), *debris), 1.75, .29)

    for key, event in events.items():
        event["label"], event["group"] = CATALOG[key]
    tiny.close()
    (dest / "pack.json").write_text(json.dumps({"sources": SOURCES, "events": events},
                                              ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("tiny", type=Path)
    cli.add_argument("prepared", type=Path)
    cli.add_argument("--out", type=Path, default=DEST)
    args = cli.parse_args()
    build(args.tiny, args.prepared, args.out)
