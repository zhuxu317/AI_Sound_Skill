# Arcana · 秘境音效库

**[打开离线试听台](index.html)**　·　[符文点亮](arcana_sigil-01.wav)　·　[巫妖回笑](arcana_cackle-02.wav)　·　[穿越裂隙](arcana_slip-01.wav)　·　[消息到达](arcana_mail-01.wav)

保留整个目录，双击 `index.html`。点编号可试听不同版本，WAV 链接对应当前版本。搜索支持中文、英文标签、事件 ID 和发布者。目录自带的试听台使用本地 WAV，初始音量 50%，不会自动播放。只有主动打开来源或许可链接才需联网。项目统一打包的 ZIP 使用通用试听页，界面略有不同。

| 主题 | 事件 | WAV | 时长 | 适合的场景 |
| --- | ---: | ---: | ---: | --- |
| 奇幻 | 15 | 46 | 49.87 秒 | 符文、治疗、神龛、炼金与使魔 |
| 恐怖 | 14 | 34 | 103.70 秒 | 地底呜咽、巫妖、亡灵、异象和不祥预兆 |
| 科幻 | 24 | 65 | 55.72 秒 | 无人机、磁锁、气动机构、异常通讯和空间裂隙 |
| 界面 | 17 | 48 | 19.31 秒 | 任务、消息、信标、终端、连升和失效反馈 |
| **合计** | **70** | **193** | **228.60 秒** | 每个事件 2–5 个可单独使用的版本 |

WAV 共 13.96 MiB，均为 32 kHz、16 位 PCM、单声道。单条 0.112–5.701 秒，中位时长 0.545 秒。193 条对应 187 个不同的原始音频文件，其中两份长录音各选了四段互不重叠的声音。没有用变速、改音高、重复截取相同片段或生成模型扩充数量。

## 在游戏中使用

在仓库根目录运行以下命令。整包是可选下载，实际项目可只嵌入所需事件。

```sh
SFX=game-sfx-engineer/scripts/sfx.py
PACK=packs/arcana/pack.json
python3 "$SFX" search @arcana --pack "$PACK"
python3 "$SFX" search @arcana 恐怖 --pack "$PACK"
python3 "$SFX" build @arcana --pack "$PACK" --out build/arcana.js
python3 "$SFX" build arcana_sigil arcana_sweep arcana_mail --pack "$PACK" --out build/three.js
```

浏览器引入生成的脚本后，首次点击中调用 `await sfx.unlock()`。例如游戏已有“施法”按钮时可接入以下代码。

```js
const sfx = GameSFX.create({volume: 0.6});
document.querySelector("#cast").addEventListener("click", async () => {
  if (await sfx.unlock()) sfx.play("arcana_sigil");
});
```

- 本包只提供采样。分组为 `@arcana`，按事件或标签搜索。在包含可选包的仓库里也可以用 `--extras` 代替 `--pack "$PACK"`。单条试听保留文件原音，游戏播放器还会应用事件增益、变体轮换、并发限制及部分事件的轻微音高变化。
- 游戏动作可用短促的 `arcana_mend`、`arcana_latch` 或 `arcana_tab`。惊吓、低鸣和机械氛围适合低频触发。部分尾音为截取后淡出，不保证无缝循环。幽灵低频在手机扬声器上可能较弱。

## 原始发布与授权

2026-12-15 逐页核对。下列 OpenGameArt 作者发布页都明确链接 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.zh-hans)。在声明人有权处分的权利范围内，[CC0 正文](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)允许复制、修改、商用以及以单独 WAV 或素材包形式再分发，无强制署名。保留发布者与来源以便复核。CC0 不保证其他人的权利已清除，也不授予商标、隐私或代言许可。

| 原始发布页 | 发布者 | 选用条数 |
| --- | --- | ---: |
| [Magic Spell SFX](https://opengameart.org/content/magic-spell-sfx) | JaggedStone | 7 |
| [Cure Magic](https://opengameart.org/content/cure-magic) | Someoneman | 8 |
| [Magic Words + Healing Sound Effect](https://opengameart.org/content/magic-words-healing-sound-effect) | Spring Spring | 1 |
| [Mystery Sting](https://opengameart.org/content/mystery-sting) | railkill | 1 |
| [3 dark magic spells](https://opengameart.org/content/3-dark-magic-spells) | qubodup | 2 |
| [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) | artisticdude | 40 |
| [Sand spell](https://opengameart.org/content/sand-spell) | qubodup | 1 |
| [Ghost Monster Voice Moaning & Growling](https://opengameart.org/content/ghost-monster-voice-moaning-growling) | qubodup | 5 |
| [Ghost Voice Pack](https://opengameart.org/node/166918) | Sorth | 5 |
| [Ghost](https://opengameart.org/content/ghost) | Ogrebane | 1 |
| [Scary High-pitched Ghost](https://opengameart.org/content/scary-high-pitched-ghost) | Fupi | 1 |
| [String and piano horror stings](https://opengameart.org/content/string-and-piano-horror-stings) | congusbongus | 2 |
| [Space Impending Danger SFX](https://opengameart.org/content/space-impending-danger-sfx) | aquinn | 8 |
| [60 CC0 Sci-Fi SFX](https://opengameart.org/content/60-cc0-sci-fi-sfx) | rubberduck | 44 |
| [50 CC0 Sci-Fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | 32 |
| [Long Sci-fi Sting](https://opengameart.org/content/long-sci-fi-sting) | Fupi | 1 |
| [50 CC0 retro / synth SFX](https://opengameart.org/content/50-cc0-retro-synth-sfx) | rubberduck | 28 |
| [UI Sounds](https://opengameart.org/content/ui-sounds-0) | HaelDB | 6 |

只选用发布页的正式下载文件。Sorth 在 2024-11-17 的[原页评论](https://opengameart.org/node/166918)中确认声音由本人录制，本包只选笑声和非语言发声。Spring Spring 的作品只取治疗音。合成器、录音及后期设计均有收录，中文名称表示建议用途。

## 处理记录与复现

- [pack.json](pack.json) 是构建清单，也用于反查事件与原件。18 个发布页对应 26 个下载文件，各有下载地址、原名、发布日期、核验日期和 SHA-256。`originals` 的时间区间为原文件秒数。
- [processing.csv](processing.csv) 逐条记录来源键、原文件在包内的路径、原件和输出 PCM 的 SHA-256、裁剪帧、首尾淡化帧、增益、起音、峰值及加权电平。帧号按重采样后的 32 kHz 计，起点包含、终点不包含。输出哈希不含 WAV 头。
- [prepare.py](prepare.py) 以浮点混为单声道，重采样后施加 24 Hz 高通，再以 60% 直达声混入 40% 经 6.4 kHz 低通的信号。保留约 3 ms 起音前沿，首尾淡化。按最强 150 ms 的 K 加权均方能量匹配短音量级，以 4 倍过采样复核峰值。这项短时指标不等于整段综合响度。
- 本版按幅值首次超过文件峰值的 6% 测起音，最迟 3.66 ms。4 倍过采样估计峰值最高 −3.20 dBFS。所有 WAV 首尾样点归零，PCM 哈希互异。

仅重做音频才需要依赖。验证环境为 Python 3.12、NumPy 2.3.5、SciPy 1.18.1、FFmpeg 9.0，以及能读取 7z 的 bsdtar。在仓库根目录执行，输出目录需为空。

```sh
python3 packs/arcana/prepare.py --fetch --cache build/arcana-originals --out build/arcana-remake
```

`--fetch` 仅从清单中的 OpenGameArt 官方链接获取缺失文件，完整原件约 50.90 MiB。已有原件时去掉该参数可完全离线重建。可用 `--ffmpeg` 和 `--bsdtar` 指定工具。原件校验不符会中止，须重新核对版本与许可。解码器或数值库版本变化可能影响少量样点。
