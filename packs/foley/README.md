# 动作与材质 · Foley

直接打开 [listen.html](listen.html)，按类别、中文关键词或事件 ID 搜索。点编号单听，点名称依次播放同一事件的各个版本。文件名可保存当前 WAV。离线试听只需浏览器、`listen.html`、`tracks.js` 和同目录 WAV。波形按每条录音的峰值分别缩放，播放器不应用游戏端的事件增益。

**101 个事件，349 条独立 WAV，每个事件 2–6 条。** 总计 149.22 秒，音频文件共 9,565,400 字节（9.12 MiB）。16 位 PCM、32 kHz、单声道，单条长约 0.064–4.205 秒。未收录枪声，未用模型生成或变速、移调扩充版本。

| 类别 | 事件 | WAV | 可先试听 |
| --- | ---: | ---: | --- |
| 步态 | 22 | 78 | [冻砾石脚步](foley_frost_walk-01.wav)、[金属板落地](foley_metal_land-01.wav) |
| 动作 | 21 | 59 | [布料翻动](foley_cloth_sweep-01.wav)、[轻盈划过](foley_swish_light-01.wav) |
| 金属 | 16 | 53 | [工具散落](foley_tool_scatter-01.wav)、[金属振铃](foley_ring-01.wav) |
| 木材 | 15 | 54 | [木材劈裂](foley_splinter-01.wav)、[木块翻滚](foley_wood_roll-01.wav) |
| 硬物 | 14 | 47 | [石屑落下](foley_chip-01.wav)、[碎玻璃散落](foley_shards-01.wav) |
| 泥水 | 13 | 58 | [拔出泥脚](foley_mud_pull-01.wav)、[水花飞散](foley_spray-01.wav) |

## 打包

从项目根目录运行。第一条命令生成整组 JavaScript，第二条只导出土地慢步、奔跑和落地的 11 条 WAV 及对应清单。输出目录用新目录。

```sh
python3 game-sfx-engineer/scripts/sfx.py build @foley --pack packs/foley/pack.json --out ./foley.js
python3 game-sfx-engineer/scripts/sfx.py build foley_dirt_walk foley_dirt_run foley_dirt_land --pack packs/foley/pack.json --wav --out ./foley-test
```

## 来源与授权

2026-12-15 核对以下 11 个作者发布页并读取原始压缩包。每个版本对应一个不同的源文件。按 [CC0 1.0 中文摘要](https://creativecommons.org/publicdomain/zero/1.0/deed.zh-hans) 和 [法律文本第 1–4 节](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)，在发布者有权处置的版权和邻接权范围内，可以商用、修改、用于游戏，也可以将单独 WAV 装入可下载音效库再分发，无强制署名要求。保留作者信息便于追溯。CC0 不保证权属，也不处理第三方商标、隐私等权利。

| 作者 | 发布页 | 本包 WAV |
| --- | --- | ---: |
| rubberduck | [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | 78 |
| rubberduck | [75 CC0 breaking / falling / hit sfx](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) | 55 |
| Nox_Sound_Design | [Essentials Series](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound)，仅选 Footsteps 与 Iceland Footsteps，包内 `Essentials_Series_README.pdf` 也标明 CC0 | 52 |
| rubberduck | [100 CC0 SFX #2](https://opengameart.org/content/100-cc0-sfx-2) | 51 |
| rubberduck | [40 CC0 water / splash / slime SFX](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) | 33 |
| rubberduck | [25 CC0 mud sfx](https://opengameart.org/content/25-cc0-mud-sfx) | 25 |
| Ogrebane | [Wood and Metal Sound Effects, Volume 2](https://opengameart.org/content/wood-and-metal-sound-effects-volume-2) | 22 |
| HaelDB | [Footsteps Leather, Cloth, Armor](https://opengameart.org/node/6197)，作者并列提供 OGA-BY 3.0 和 CC0，依 [OpenGameArt 多许可说明](https://opengameart.org/content/faq) 选用 CC0 | 12 |
| artisticdude | [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) | 10 |
| OwlishMedia | [202 More Sound Effects](https://opengameart.org/content/202-more-sound-effects)，仅选布料声 | 6 |
| TinyWorlds | [Different steps on wood, stone, leaves, gravel and mud](https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud) | 5 |

## 处理与限制

- [pack.json](pack.json) 按相同下标配对 `files` 和 `originals`，由 `sources` 给出作者、下载来源、许可、核查日期和处理说明。[archives.json](archives.json) 固定压缩包 SHA-256，[takes.tsv](takes.tsv) 记录分组、事件和源文件顺序。
- FFmpeg 解码、35 Hz 高通、5.5 kHz 高频衰减 1.8 dB，转为 32 kHz 单声道。主起音前最多留 3 ms，淡入不超过 0.5 ms，淡出不超过 25 ms。以 35 ms 和 120 ms 窗口计算短时能量，为同一事件的各版本匹配电平，保留原始动态。
- [processing.tsv](processing.tsv) 逐条记录原件和成品 SHA-256、裁切区间 `[start, stop)`、淡入淡出长度、增益、起音位置与整数峰值。时间字段单位为 32 kHz 采样点。起音取成品首次超过自身峰值 6% 的位置，本批最迟 3 ms。首尾采样值均为零，最大绝对采样峰值 0.700，4 倍过采样估计峰值 0.812，均低于满幅。
- 源文件含 259 条 OGG、68 条 WAV 和 22 条 AIFF。转存 PCM 无法恢复有损编码丢失的细节。录音空间和底噪有差异，部分落物声含连续弹跳。中文标签描述适用场景，不能据此确定现场录音道具。多个声音叠加时仍须预留混音余量。

## 从原件重建

日常试听与打包无需原始 ZIP。完整重建需 Python 3、NumPy 和 FFmpeg，本次用 Python 3.12.14、NumPy 2.3.5、FFmpeg 9.0。不同解码器和平台的舍入可能影响成品哈希。

1. 从 [Nox Sound 作者页](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound) 的免费入口取得 `Essentials_Series_NOX_SOUND.zip`（约 988 MiB），或复用已核验的同版原包，放入 `./archives/`。
2. 从项目根目录运行下方命令。`--fetch` 仅补齐缺失的 10 个 OpenGameArt 原包（合计约 24 MiB）。已备齐全部原包时去掉 `--fetch`，即可离线运行。若原件哈希变化，脚本会停止，需重新核对版本和许可。

```sh
python3 packs/foley/prepare.py ./archives --out ./rebuilt-foley --ffmpeg ffmpeg --fetch
```

新目录会生成 WAV、清单、处理记录和试听页。可按 [processing.tsv](processing.tsv) 的 `wav_sha256` 检查重建结果。本次相同环境两次构建的 353 个输出文件逐字节一致。
