# Motion · 机械与生活互动

[离线试听](index.html) · [事件清单](pack.json) · [逐条剪辑记录](edits.json)

**114 个事件，250 条独立录音。** 其中 68 个事件有多个录次。WAV 合计 23.43 MiB、278.5 秒，每条 0.11–5.20 秒。全部为 44.1 kHz、16 位单声道 PCM。打开同目录的 `index.html` 即可按名称和标签搜索、切换版本、试听。移动时保留完整目录。

建议从[车外关门](motion_car_door_close_out-01.wav)、[车内关门](motion_car_door_close_in-01.wav)、[侧滑门](motion_truck_slide_open-01.wav)、[棘轮扳手](motion_ratchet_wrench-01.wav)、[快门](motion_shutter-01.wav)和[魔术贴](motion_velcro-01.wav)开始。车内外录音可按玩家所在位置切换，未确认同步录制。怠速、行驶和家电声经过截取和淡出，按单次播放制作，未做无缝循环。

车辆 115 条（轿车 54、货车 61），门与锁 35 条，桌面 34 条，工具 21 条，厨房 19 条，生活杂物 14 条，机械 8 条，家电与水槽 4 条。

## 在项目中使用

以下命令从项目根目录执行。分组为 `motion`，事件以 `motion_` 开头。选几个动作打包可减小浏览器内存占用。

```sh
python3 game-sfx-engineer/scripts/sfx.py search --pack packs/motion/pack.json @motion
python3 game-sfx-engineer/scripts/sfx.py build motion_car_start motion_truck_slide_open motion_shutter --pack packs/motion/pack.json --out interactions.js
python3 game-sfx-engineer/scripts/sfx.py build @motion --pack packs/motion/pack.json --out motion.js
```

## 录音与许可

2026-12-15 核对下列作者发布页及下载文件。作者为这些声音标注 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.zh-hans)，就其拥有且可处分的权利，允许游戏内使用、修改、商用及将独立 WAV 再分发，无强制署名。保留出处以便复核。CC0 的[限制和免责声明](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)仍适用，不涵盖第三方商标，也不表示作者为使用者背书。

| 作者与作品页 | 收录 | 原件与筛选范围 |
|---|---:|---|
| Nox_Sound_Design · [Essentials Series](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound) | 115 | 只取车辆目录，含车门、仪表、手刹、车窗和引擎。作者页面和包内说明均标 CC0。所选文件为 48 kHz，113 条 PCM24、2 条 PCM32。 |
| OwlishMedia · [202 More Sound Effects](https://opengameart.org/content/202-more-sound-effects) | 102 | 家庭实录，覆盖门锁、厨房、相机、文具和包装。44.1 kHz PCM16。部分原名只有编号，中文动作名按作者分类和听感选用。 |
| bart · [68 Workshop Sounds](https://opengameart.org/content/68-workshop-sounds) | 21 | 车库实录，电钻、棘轮、翻找工具和连续敲击。原件为 44.1 kHz 双声道浮点 WAV。 |
| BMacZero / Brian MacIntosh · [Mechanical Sounds](https://opengameart.org/content/mechanical-sounds) | 8 | 小型机械碰扣、拨杆、打字机。44.1 kHz PCM16。 |
| bretbernhoft · [General Household Sound Effects](https://opengameart.org/content/general-household-sound-effects) | 4 | 44.1 kHz 双声道 PCM32，含开罐器、吸尘器、水槽和[微波炉启动](motion_microwave-01.wav)。作者特别说明可修改及再分发。每份长录音只取一个独立片段。 |

## 处理与复现

每条成品对应一份不同的原始 WAV。未使用模型生成、变速或移调扩充数量。部分长音仅保留指定区间。立体声通常取均值，若合并后能量下降超过 4 dB，则保留能量较强的单侧声道。本版有 4 条使用单侧。按事件类型做 29–65 Hz 高通、起音定位、尾部修剪和淡入淡出。按 80 毫秒短时能量调整增益，并用 4 倍过采样估计峰值、预留约 3 dB 余量。此余量针对单文件，多声叠加仍需总线控制。

[原件明细](sources.json)提供作者页、原件名、下载线索和 SHA-256。[选段表](selection.tsv)中 `excerpt` 以秒记录起点和时长，空白表示整份原录音参与自动修剪。[剪辑记录](edits.json)中 `source_start`、`source_end` 是按原采样率计的帧区间，末帧不含。淡变、重采样后的额外修剪与起音帧按 44.1 kHz 计。`pcm_sha256` 校验 WAV 中不含文件头的原始 PCM。

使用 [prepare.py](prepare.py) 离线重建。将 `Essentials_Series_NOX_SOUND.zip`、`MoreSounds.zip`、`workshop.7z` 和两个单文件来源下列出的原始 WAV（共 12 个，见 [sources.json](sources.json) 中各自的 `files`）放在同一目录下，无需解压或重命名。Nox Sound 在作者页选择免费入口。官方原包不随本库分发，若版本变更导致哈希不符，脚本会停止。

```sh
python3 packs/motion/prepare.py /path/to/originals --out ./motion-rebuilt
```

使用 Python、NumPy、SciPy 和 7-Zip 命令行工具（`7z` 或 `7zz`），输出目录须为空。验证环境为 Python 3.12.14、NumPy 2.3.5、SciPy 1.18.1。在本项目内执行时也会复用项目的试听页模板生成 `index.html`。若单独使用本目录，请将脚本、选段表和原件明细放在一起。没有项目模板时可生成 WAV 和两份 JSON，试听页可沿用随包版本。

## 本版验证

- 250 份原件和 250 段成品 PCM 各自的 SHA-256 均无重复。与核对时项目其他包中的 899 条声音比对，事件、来源键和 PCM 哈希均无冲突。
- 每条 WAV 首尾采样为零，首次超过自身峰值 6% 的时间在 3.54 毫秒内。4 倍过采样估计最高峰值约为满幅的 69.5%。
- 用以上命令构建分组和三个示例事件。Chromium 151 离线打开试听页，检查搜索、切换录次、随机播放和停止。分组包经 Web Audio 离线逐条渲染，250 条均有输出。听感为抽查。
- 用同批原件在空目录重建，250 个 WAV、`pack.json`、`edits.json` 与 `index.html` 均逐字节一致。更换项目试听页模板或依赖版本后，输出可能变化。
