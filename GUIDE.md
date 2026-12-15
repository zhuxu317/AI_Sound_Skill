# AI Sound Skill · 使用与开发指南

[简体中文首页](docs/zh-CN.md) · [English](README.md)

**[打开游戏音效库](examples/library.html)**　下载项目后先解压，双击根目录的 `index.html`。点橙色「试听」即可播放，点 01、02 等编号切换版本，点「下载 WAV」保存所选录音。

给 Codex 做游戏用的音效工具。用同一组脚步、挥动、刀剑碰撞、枪声和拾取动作，比较简单电子声、分层合成与实录采样混音。四个内嵌音频的示例都能离线打开，运行时不需要 API、服务器或外部音频文件。

**[先听 15 秒对比](examples/compare.wav)**　·　[三种音源对比](examples/listen.html)　·　[落球实验](examples/drop.html)　·　[317 条 CC0 音效](examples/library.html)

**[新素材串听 · 30 秒](examples/tour.wav)**　·　[高质量音源与开放视频取声初稿](research/README.md)

建议先调低音量。只需要试听时，也可单独下载 `examples/library.html`。跨页跳转请保留整个 `examples/` 目录及其同级的 `packs/`。旧的 `*.template.html` 入口会自动跳转。

## 连续实录与扩展包

[连续实录对比](examples/field.html)每 6 秒换一组。每组先听单声重复，再听原录音中的一段连续声音。综合响度按组匹配。两者使用不同片段，收音条件也可能影响听感。用下方的「按住试听」试不同长度，松开后保留自然尾声。这个交互模式会循环拼接两段录音。

[扩展素材库](examples/packs.html)按需读取 `packs/` 里的文件，支持搜索、切换版本、试听、定位长音、查看署名和打开对应原文件。请保留目录结构。独立扩展 ZIP 自带一个本地 `index.html`。核心安装包和扩展包分开提供。

## 收录清单

共有 **1,158 条可选声音**，含 378 类事件的 1,128 条短音和 30 条独立环境长音。这里统计的是游戏用素材条目，部分来自同一份原始录音的不同区间。对比混音、交互循环、视频取声实验以及使用单独授权的铁匠铺录音均不重复计入。

| 素材 | 数量 | 试听与来源 |
| --- | ---: | --- |
| 核心库 | 317 | [离线试听](examples/library.html) · [出处](game-sfx-engineer/references/sources.md) |
| 连续实录 | 19 | [按住试听与对比](examples/field.html) · [处理与来源](packs/field/README.md) |
| 动作拟音 | 349 | [听脚步、衣料与碰撞](packs/foley/listen.html) · [来源](packs/foley/README.md) |
| 机械生活 | 250 | [听车辆、工具与生活互动](packs/motion/index.html) · [来源](packs/motion/README.md) |
| 奇幻界面 | 193 | [听魔法、科幻与游戏反馈](packs/arcana/index.html) · [来源](packs/arcana/README.md) |
| 自然环境 | 30 | [长音播放器](examples/packs.html) · [来源和剪辑](packs/nature/README.md) |

长音合计 32 分 44 秒。每条 38–85 秒，29 条做了循环处理，[雷响雨至](packs/nature/nature_storm_onset.ogg)保留自然变化，适合单次播放。长音成品为 48 kHz 立体声 Ogg Opus。部分录音来自公开 AAC 副本，转码无法恢复原始录音细节。具体获取路径、许可和剪辑记录见[长音源清单](packs/nature/sources.json)。

## 核心版

核心版收录 **87 类事件、317 条 CC0 音效**。原创代码及文档采用 [MIT](LICENSE)，声音的许可和出处见[音频说明](game-sfx-engineer/AUDIO.md)。另有两个不计入游戏短音数量的立体声视频样本，[鸥鸣拍岸](research/video-demo/mission-creek-gulls-waves.wav)和[林间风声](research/video-demo/darke-lake-wind.wav)。

30 秒串听每隔 6 秒换场，依次是五种路面、探索旧屋、奇幻遭遇、太空舱和桌游。点击[素材库](examples/library.html)顶部的场景名称可逐段试听，再通过分类和搜索找到单个 WAV。

![按分类筛选与试听](examples/library-preview.png)

## 原版听感对比

| 时间 | 音源 | 建议关注 |
| --- | --- | --- |
| 0–5 秒 | A　简单电子声 | 注意不同动作中相似的滑音 |
| 5–10 秒 | B　分层合成 | 听接触瞬间、金属余响和低频冲击 |
| 10–15 秒 | C　采样混音 | 听连续三次触发时的纹理变化与声场 |

三段音频使用相同的动作时间、力度和左右位置。随附 WAV 的每段综合响度经 FFmpeg EBU R128 分段测量均为 −20.0 LUFS，最高真峰值约 −2.3 dBTP。互动页会轮换变体，单次响度会有变化。

![音效工作台截图](examples/listening-desk.png)

## 如何初验

1. 打开 [工作台](examples/listen.html)，按 **1** 选枪声、**2** 选金属碰撞，按 **X** 依次听三种音源。按 **L** 连续播放，期间可以按 **A**、**B**、**C** 比较。按 **S** 听一组动作，**Esc** 停止。
2. 打开 [落球实验](examples/drop.html)，分别选电子声和材质采样，点击「依次落球」。在同一轨道上从不同高度落球，比较力度、反弹声和声像。
3. 在 [素材库](examples/library.html) 搜索「金属」、`glass` 或作者名，可直接点波形播放，或点「随机试听」在筛选结果中挑选。展开「录音出处」可查看作者和原始文件名。

## 在 Codex 里使用

在仓库根目录用 Python 3.9 或更新版本生成独立安装包。脚本只收录指定的代码、文档和三个已核查的 CC0 素材目录，生成 ZIP 和同名 SHA-256 校验文件。macOS 或 Linux 可按以下步骤安装，已有同名目录时会跳过安装。

```sh
python3 tools/package_skill.py
skills="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$skills"
test -e "$skills/game-sfx-engineer" || python3 -m zipfile -e dist/game-sfx-engineer.zip "$skills"
```

在新的游戏对话中可直接这样说。

> 用 $game-sfx-engineer 改进这个游戏的打击感。空挥只保留破风声，碰到不同材质时播放对应的撞击声。保留单文件 HTML 和静音设置，给我听修改前后的同一段动作。

## 在项目中直接调用

打包工具需要 Python 3.9 或更高版本。游戏端只需要浏览器的 Web Audio。也可以导出 WAV 交给已有引擎。

```sh
SFX=game-sfx-engineer/scripts/sfx.py
python3 "$SFX" search --groups
python3 "$SFX" search @steps
python3 "$SFX" build @steps door_open --out build/walk.js
python3 "$SFX" build shot metal --out build/action.js
python3 "$SFX" build shot metal --mode synth --out build/compact.js
python3 "$SFX" build metal swing step --wav --out build/native
```

只打包枪声和金属碰撞时，默认录音版约 732 KB，纯合成版约 21 KB。可用 `--variants 2` 减少录音数量。将 `<!--SFX_BUNDLE-->` 放在模板中，再用 `--template` 和 `--out` 生成单文件 HTML。

- [Skill 的工作流程](game-sfx-engineer/SKILL.md)涵盖触发时机、材质选择和验收。
- [浏览器接入示例](game-sfx-engineer/references/web-audio.md)涵盖首次手势、混音、限流和销毁。
- [扩展音效包](game-sfx-engineer/references/sources.md)说明如何导入自己的录音或已获授权的生成音频。PCM16 WAV 可直接处理，其他格式可使用本机 FFmpeg。

## 选用独立扩展

独立下载的短音扩展可解压到 `$SKILL/optional/<包名>/`，并确保其下有 `pack.json`。在仓库内运行时，脚本还会读取同级的 `packs/`。不带 `--extras` 时，默认搜索和打包范围保持为核心库。使用外部包时也可通过 `--pack 路径/pack.json` 指定。

```sh
python3 game-sfx-engineer/scripts/sfx.py search --extras --groups
python3 game-sfx-engineer/scripts/sfx.py search --extras @field
python3 game-sfx-engineer/scripts/sfx.py build --extras field_single field_short field_long --out build/takes.js
```

游戏中的固定动画可以匹配一段独立实录。需要由用户控制时长时，使用[连续录音包](packs/field/README.md)里的 `hold.js`、`dynamic.wav` 和 `loop.json`。环境长音使用独立的 `ambience.json` 文件与 `sfx.py ambience` 命令，保留立体声及循环标记。用 `--out` 可以把筛选出的音频和出处一起复制到游戏目录。

## 许可与署名

原创代码与文档使用 [MIT](LICENSE)。请随代码副本保留版权和许可声明，打包脚本已将其写入导出的 JS 和 HTML。音频采用独立的[许可说明](game-sfx-engineer/AUDIO.md)。外部扩展和自带录音按各自许可处理。

默认库有 9 个分类，87 类事件，每类有 2–5 条单声道 PCM16 WAV。另有 8 类程序合成配方，每类 4 种变体。音效作为游戏素材使用，未接入在线生成服务。

| 素材来源及原作者 | 使用范围 | 发布页许可 |
| --- | --- | --- |
| [Fantasy Sound Effects / Tinysized SFX](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx) · Vehicle / Jan Schupke | 金属、挥动、脚步、按键、拾取、水滴、碎屑 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [The Free Firearm Sound Library](https://opengameart.org/node/21826) · Ben Jaszczak、Brian Nelson、Kevin Heras、Matthew Nanney | 游戏枪声、爆炸层 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Impact Sounds](https://kenney.nl/assets/impact-sounds) · Kenney | 脚步、金属、木材、玻璃、石头、软垫 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [RPG Audio](https://kenney.nl/assets/rpg-audio)、[Casino Audio](https://kenney.nl/assets/casino-audio) · Kenney | 开关门、书本、布料、桌游、骰子 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds)、[Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds)、[Digital Audio](https://kenney.nl/assets/digital-audio) · Kenney | 界面、太空、科幻与街机反馈 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [80 CC0 RPG SFX](https://opengameart.org/node/86018) · rubberduck | 生物、法术、物品、锁链、碎石 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

[核心清单](game-sfx-engineer/assets/core/pack.json)、[扩展清单](game-sfx-engineer/assets/expansion/pack.json)与 [Kenney 清单](game-sfx-engineer/assets/kenney/pack.json)逐条记录原文件名、剪辑来源和处理方式。爆炸是录音与程序化低频的混合。生成的 JS 会保留用到的来源信息，可通过 `GameSFXBank.sources` 查看。上表许可说明针对所引用的素材。

## 复现与检查

运行 `python3 tools/build_examples.py` 可从 `tools/templates/` 重建示例并生成 `dist/AI_Sound_Skill-listen.zip`。这个试听包只有四个中文命名的网页，解压后从「01 打开音效库.html」开始。

```sh
python3 tools/build_examples.py
python3 tools/build_packs.py --archives
python3 -B -m unittest discover -s tests -v
node --test tests/*.test.cjs
# 下列开发检查需要本机可用的 Playwright 和 Chromium
node tests/browser.cjs
node tests/listening-pack.cjs
node tests/field.cjs
node tests/packs.cjs
node tools/preview.cjs
node tools/tour.cjs
```

测试覆盖音频格式、采样起音、来源映射、构建一致性、去重复、并发、静音、取消排程和浏览器实际渲染。浏览器检查采用离线 Chromium，包括窄屏视口。Safari、真实手机和扬声器听感还需单独确认。

仓库已经包含处理后的音频。连续录音对比的源文件核验与重做步骤见[说明](packs/field/README.md)。若要重做核心录音，可使用安装了 NumPy、SciPy 的 Python 环境运行 `tools/prepare_core.py`，传入原版 tinysized.zip 和已解压的 Prepared SFX Library 目录。常规打包与试听不需要这些原始大文件。

[扩展包脚本](tools/prepare_expansion.py)读取扩展清单中的 7 个 ZIP，依赖 NumPy 和 FFmpeg，会核对压缩包哈希。默认库的多个来源为有损 OGG，导出 WAV 便于游戏引擎使用，音质仍受原文件限制。


## 仅在本地试用的扩展

[Ore.e Refineries 的铁匠铺录音](https://oree.storijapan.net/praxis/sound-of-work/)由 Eero Yli-Vakkuri 与 Jesse Sipola 发布，使用 [COOL 1.0](https://oree.storijapan.net/cool/) 及随包授权。项目只提供[处理脚本](tools/prepare_workshop.py)。仓库与安装 ZIP 都不含这组录音、试听 WAV 或内嵌音频的扩展页面。若接受其条件，可从作者处取得独立短音包，在装有 NumPy 和 SciPy 的环境中执行以下命令。

```sh
python3 tools/prepare_workshop.py /path/to/sow-blacksmith-ed1-oneshots.zip
python3 tools/build_examples.py
python3 game-sfx-engineer/scripts/sfx.py build anvil steel --pack game-sfx-engineer/optional/workshop/pack.json --out build/forge.js
```

脚本会核对压缩包哈希。生成的 `examples/workshop.html` 和 `examples/workshop.wav` 可在本地试听，扩展需要显式传入 `--pack` 才会参与游戏构建。
