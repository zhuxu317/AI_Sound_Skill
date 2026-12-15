"""Rebuild the extra CC0 one-shots from local ZIPs with NumPy and FFmpeg.

The core kit runs without these build tools. Use the exact archives named below.
"""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import wave
from zipfile import ZipFile

import numpy as np

OUT = Path(__file__).resolve().parents[1] / "game-sfx-engineer/assets/expansion"
RATE = 44100
# A pack is pinned to its specific checked release. Recheck terms before updating a hash.
ARCHIVES = {
    "impact": ("Impact Sounds", "kenney_impact-sounds.zip", "029d734af1582474edf3a694d1b0cebc97c1c152f2f39fa34d4c2bafc5de77f8"),
    "room": ("RPG Audio", "kenney_rpg-audio.zip", "6dbeaf8544da958d8f2adcb4a4a4b76c1ade34a05f8ab9edccd327da7375f38b"),
    "fantasy": ("80 CC0 RPG SFX", "80-CC0-RPG-SFX_0.zip", "1c2f06ff4e8563b5b8b745b23cf213c1474142a69bb82bd8f5e10d9b3f7a7bbd"),
    "table": ("Casino Audio", "kenney_casino-audio.zip", "f36250766ac5bc378c13708ddf12a23a8e54a3251f8d482c7536e51b5dbafa18"),
    "interface": ("Interface Sounds", "kenney_interface-sounds.zip", "f2193d072726d6758a5f7871b2dcc54dcce0d5c35c6f0a62f92549b327c81232"),
    "space": ("Sci-Fi Sounds", "kenney_sci-fi-sounds.zip", "119340f351a5098ad814f78719438c0da355a9ce8a4c8a3af6a8d48aa3d49e04"),
    "digital": ("Digital Audio", "kenney_digital-audio.zip", "24e6ce28b76a6d8c89cff4d331e0965ff5c3de8a73c612028e9d363cc64e4f06"),
}
# Group, event ID, display name, source pack, stem, keep at most N takes, search terms.
SPEC = """
steps step_grass 草地脚步 impact footstep_grass 5 grass lawn 草坪
steps step_concrete 水泥脚步 impact footstep_concrete 5 concrete sidewalk 石板 硬地 混凝土
steps step_wood 木地板脚步 impact footstep_wood 5 wood floor 木板 室内
steps step_carpet 地毯脚步 impact footstep_carpet 3 carpet indoor 室内 轻步
steps step_snow 雪地脚步 impact footstep_snow 5 snow winter 踩雪 冰雪
steps step_boot 靴子脚步 room footstep 5 boots shoes 靴子 皮鞋
impact punch 身体受击 impact impactPunch_medium 4 punch hit 拳击 打击 中
impact punch_heavy 重击 impact impactPunch_heavy 4 punch hit heavy 重拳 打击
impact metal_tap 金属轻碰 impact impactMetal_light 4 metal tap clang 金属 轻击
impact metal_heavy 金属重击 impact impactMetal_heavy 4 metal impact heavy 金属 硬碰
impact plate 金属板撞击 impact impactPlate_heavy 4 armor shield plate 装甲 盾牌
impact bell 钟声 impact impactBell_heavy 3 bell toll 金属 敲钟
impact tin 铁罐撞击 impact impactTin_medium 3 tin hollow 碰撞 空心
impact glass_heavy 玻璃重碰 impact impactGlass_heavy 4 glass heavy impact 玻璃 撞击
impact wood_tap 木头轻敲 impact impactWood_light 4 wood tap 轻碰
impact wood_heavy 木头重击 impact impactWood_heavy 4 wood heavy 撞击
impact soft_tap 软物轻撞 impact impactSoft_medium 4 soft thud 软垫
impact blade 短促刃响 fantasy blade 3 blade sword slash 刀剑 斩击
impact draw 金属抽出 room drawKnife 3 draw unsheathe blade 出鞘 金属
impact rubble 碎石滚落 fantasy stones 4 stone rock debris 石块 碎石
room door_open 开门 room doorOpen 2 door open 开门 房间
room door_close 关门 room doorClose 4 door shut close 关门 房间
room creak 木头吱响 room creak 3 wood hinge creak 木门 地板
room chain 链条晃动 fantasy chain 3 rattle metal 铁链 锁链
room lock 锁扣响动 fantasy lock 3 unlock latch key 开锁 钥匙 上锁
room page 翻书 room bookFlip 3 book page flip 纸张 翻页
room paper 纸页摩擦 fantasy book 4 book paper rustle 纸张 翻页
room book_put 放下书本 room bookPlace 3 book place drop 书本
room cloth 衣料摩擦 room cloth 4 fabric rustle 衣服 布料
room pot 金属锅碰撞 room metalPot 3 pot clang kitchen 锅碗 厨房
loot coins 钱币碰撞 fantasy item_coins 3 coins loot money 金币 拾取
loot gem 宝石拾取 fantasy item_gem 4 gem jewel crystal 水晶 奖励
loot take_wood 收集木料 fantasy item_wood 3 wood inventory 木材 资源 拾取
loot take_stone 收集石料 fantasy item_stone 4 stone inventory 石材 资源 拾取
fantasy cast 施法 fantasy spell 2 spell magic cast 魔法 法术
fantasy fire 火焰法术 fantasy spell_fire 5 spell magic fire 火球 魔法
fantasy roar 野兽咆哮 fantasy creature_roar 3 monster creature roar 怪物 吼叫
fantasy slime 黏液怪 fantasy creature_slime 4 slime creature 史莱姆 怪物
fantasy beast 怪物低吼 fantasy creature_monster 4 creature monster 野兽
fantasy creature_hurt 生物受伤 fantasy creature_hurt 2 creature hurt hit 怪物 受击
table card_place 落牌 table card-place 4 card place poker 出牌 扑克
table card_slide 滑牌 table card-slide 5 card slide draw 抽牌 发牌
table card_push 推牌 table card-shove 4 card shove move 移动 手牌
table card_fan 展开手牌 table card-fan 2 fan spread cards 扇形
table pack_open 拆卡包 table cards-pack-open 2 deck booster open 拆包
table chip 筹码落桌 table chip-lay 3 chip token 棋子
table chips 筹码相碰 table chips-collide 4 chips collide token 碰撞
table stack 筹码堆叠 table chips-stack 4 stack tokens 叠放
table dice_shake 摇骰子 table dice-shake 3 dice shake 骰盅
table dice_roll 掷骰子 table dice-throw 3 dice roll throw 骰子 投掷
table die_roll 单骰落桌 table die-throw 4 die roll 单个骰子
interface confirm 确认 interface confirmation 4 confirm success 成功 接受
interface cancel 返回 interface back 4 back cancel 取消 后退
interface error 错误提示 interface error 4 error denied failure 失败 禁止
interface select 选中 interface select 4 select choose 菜单 选择
interface switch 拨动开关 interface switch 4 switch button 机械 按钮
interface toggle 切换 interface toggle 4 toggle on off 开关
interface menu_open 展开菜单 interface open 4 menu open 打开 窗口
interface menu_close 收起菜单 interface close 4 menu close 关闭 窗口
interface tick 刻度轻点 interface tick 3 tick slider dial 滑块 调节
interface prompt 询问提示 interface question 4 dialog popup 问号 通知
space airlock_open 舱门开启 space doorOpen 3 sci-fi airlock door open 气闸 开门
space airlock_close 舱门关闭 space doorClose 3 sci-fi airlock door close 气闸 关门
space shield 能量护盾 space forceField 4 shield field force 力场 防护
space laser 轻型光束 space laserSmall 4 laser small beam 激光
space laser_heavy 重型光束 space laserLarge 4 laser large beam 激光
space hull 舰体撞击 space impactMetal 4 metal hull hit 飞船 金属
space rupture 舰体破裂 space explosionCrunch 3 explosion crunch debris 爆炸
space thrust 推进器点火 space thrusterFire 3 thruster burst 飞船 加速
arcade warp 空间跳跃 digital phaseJump 4 warp phase teleport 传送 复古
arcade power 强化奖励 digital powerUp 4 power up bonus 增益 升级
arcade zap 复古光束 space laserRetro 4 laser retro 激光 街机
arcade rise 能量上升 digital phaserUp 3 rise charge 充能
arcade descend 能量下降 digital phaserDown 3 fall drain 耗尽
"""
# Target short-term energy (dB), nominal gain, pitch jitter, voices, minimum interval, priority.
MIX = {
    "steps": (-23, .58, .030, 4, .050, 1),
    "impact": (-18, .72, .028, 5, .035, 3),
    "room": (-21, .65, .018, 3, .060, 2),
    "loot": (-21, .57, .016, 3, .045, 2),
    "fantasy": (-20, .69, .023, 4, .070, 3),
    "table": (-21, .63, .016, 5, .025, 2),
    "interface": (-23, .49, 0, 2, .035, 3),
    "space": (-21, .66, .019, 5, .040, 3),
    "arcade": (-23, .54, .006, 4, .050, 2),
}


def decode(job):
    ffmpeg, data, key, target = job
    result = subprocess.run([ffmpeg, "-v", "error", "-nostdin", "-f", "ogg", "-i", "pipe:0",
                             "-ac", "1", "-ar", str(RATE), "-af", "highpass=f=24",
                             "-f", "f32le", "pipe:1"], input=data, stdout=subprocess.PIPE, check=True)
    x = np.frombuffer(result.stdout, dtype="<f4").astype(np.float64)
    peak = np.max(abs(x))
    if not np.isfinite(peak) or peak < .0001:
        raise ValueError(f"Missing audio for {key}")
    start = max(0, np.flatnonzero(abs(x) >= peak * .064)[0] - round(.0025*RATE))
    tail = np.flatnonzero(abs(x) >= peak * .002)[-1] + round(.035*RATE)
    x = x[start:tail]
    if key == "thrust":
        # Form a short acceleration cue from a sustained engine recording.
        x = x[:round(.88*RATE)]
    if not 120 < len(x) <= RATE*4:
        raise ValueError((key, len(x)))
    n = min(16, len(x)//10, max(2, np.argmax(abs(x))+1))
    x[:n] *= np.sin(np.linspace(0, np.pi/2, n))**2
    fade = min(len(x)//4, round(RATE*(.19 if key == "thrust" else .022)))
    x[-fade:] *= np.cos(np.linspace(0, np.pi/2, fade))**2
    # Match the most energetic 150 ms, with 3 dB sample peak headroom.
    n = min(len(x), round(RATE*.15))
    cs = np.cumsum(np.concatenate(([0.], x*x)))
    level = np.sqrt(np.max(cs[n:]-cs[:-n])/n)
    x *= min(10**(-3/20)/np.max(abs(x)), 10**(target/20)/level)
    return np.rint(x * 32767).astype("<i2").tobytes()


def build(folder, dest, ffmpeg):
    sources, events, assets = {}, {}, {}
    jobs, names = [], []
    for sid, (title, name, digest) in ARCHIVES.items():
        raw = folder / name
        if sha256(raw.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected release: {name}. Review source and rights first.")
        with ZipFile(raw) as z:
            if sid != "fantasy" and b"CC0" not in z.read("License.txt"):
                raise ValueError(f"Check CC0 terms in {name}")
            assets[sid] = {p:z.read(p) for p in z.namelist() if p.endswith(".ogg") and "Preview" not in p}
        url = ("https://opengameart.org/node/86018" if sid == "fantasy" else
               "https://kenney.nl/assets/" + name[7:-4])
        changes = "Selected, downmixed, high-pass filtered, trimmed, faded and levelled. PCM16 mono at 44.1 kHz."
        if sid == "space":
            changes += " Thruster cues use the first 0.88 seconds after onset."
        sources["more-"+sid] = dict(title=title, author="rubberduck" if sid == "fantasy" else "Kenney",
            url=url, license="CC0-1.0", license_url="https://creativecommons.org/publicdomain/zero/1.0/",
            archive=name, sha256=digest, changes=changes)
    for line in SPEC.strip().splitlines():
        group, key, label, sid, stem, count, *tags = line.split()
        target, gain, pitch, voices, cooldown, priority = MIX[group]
        if key in events:
            raise ValueError(key)
        paths = [p for p in assets[sid] if re.fullmatch(re.escape(stem)+r"[_-]?\d+", Path(p).stem)]
        paths.sort(key=lambda p:int(re.search(r"(\d+)\.ogg$",p)[1]))
        if key == "step_carpet":
            # The source OGG files 002 and 004 decode identically to 001 and 003.
            paths = [paths[i] for i in (0, 1, 3)]
        paths = paths[:int(count)]
        if len(paths) != int(count):
            raise ValueError((key,paths))
        files = [f"{key}-{i:02d}.wav" for i in range(1, len(paths)+1)]
        names.extend(files)
        jobs.extend((ffmpeg, assets[sid][p], key, target) for p in paths)
        events[key] = dict(label=label, group=group, tags=tags, originals=paths, files=files,
                           sources=["more-"+sid], gain=gain, pitch=pitch, voices=voices,
                           cooldown=cooldown, priority=priority)
    with ThreadPoolExecutor(5) as executor:
        clips = list(executor.map(decode, jobs))
    if len(set(clips)) != len(clips):
        raise ValueError("Duplicate clips. Check the source selection.")
    dest.mkdir(parents=True, exist_ok=True)
    for name, pcm in zip(names, clips):
        with wave.open(str(dest/name), "wb") as w:
            w.setparams((1,2,RATE,0,"NONE","NONE"))
            w.writeframes(pcm)
    (dest/"pack.json").write_text(json.dumps(dict(sources=sources, events=events),
                                           ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(f"{len(events)} events, {len(clips)} distinct takes")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("--out", type=Path, default=OUT)
    cli.add_argument("--ffmpeg", default="ffmpeg")
    args=cli.parse_args()
    build(args.folder, args.out, args.ffmpeg)
