# AI Sound Skill · 使用与开发指南

[简体中文首页](docs/zh-CN.md) · [English](README.md)

[English quick start](#english-quick-start) · [录音逐条索引](catalog.csv) · [音频授权](AUDIO.md) · [代码许可](LICENSE) · [贡献指南](CONTRIBUTING.md)

**[六段音效试听](https://zhuxu317.github.io/AI_Sound_Skill/examples/gallery.html?lang=zh-CN)** · [打开游戏音效库](examples/library.html)　下载项目后先解压，双击根目录的 `index.html`。点橙色「试听」即可播放，点 01、02 等编号切换版本，点「下载 WAV」保存所选录音。

用现场录音和拟音为游戏和短剧制作更真实的音效。支持 Codex 和 Claude Code。用同一组脚步、挥动、刀剑碰撞、枪声和拾取动作，比较简单电子声、分层合成与实录采样混音。七个内嵌音频的示例都能离线打开，运行时不需要 API、服务器或外部音频文件。

**[32 秒游戏对比](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN)**　·　[15 秒三种音源对比](examples/compare.wav)　·　[三种音源对比](examples/listen.html)　·　[落球实验](examples/drop.html)　·　[317 条 CC0 音效](examples/library.html)

**[新素材串听 · 30 秒](examples/tour.wav)**　·　[雨天的窗边](examples/window.html)　·　[全库搜索](examples/packs.html)　·　[音源调研和视频取声](research/README.md)

建议先调低音量。只听核心库时，也可单独下载 `examples/library.html`。要使用全库搜索和跨页试听，请保留同级的 `examples/`、`packs/` 和 `game-sfx-engineer/` 三个目录。旧的 `*.template.html` 入口会自动跳转。

## 连续实录与扩展包

[脚下的八种地面](packs/foley/steps.html)可以一键走过草地、木板、碎石、岩石、落叶、瓷砖、雪地和硬雪。点「奔跑」换到独立的跑步录音，再点「跑遍八种地面」比较同一路线。

[起跳与落地](packs/foley/steps.html#jump)可以从 8 种起跳地面和 10 种落点中自由组合。先听从金属板跳进浅水，再把落点换成泥地。三种腾空时间只移动落地声的播放时刻。助跑、起跳和落地分别用独立录音，游戏中应跟随实际接触时刻触发。

[同一声，换个空间](packs/rooms/index.html)用同一条敲木块、水泥脚步、玻璃或开门声，对比卧室、浴室、楼梯间、音乐厅、停车场和教堂的回声。另附的 [6 份空间响应](packs/rooms/README.md)用于卷积混响，独立于下表的可选音效。来源为有损试听副本，适合比较游戏中的空间感。

[按住试听](packs/held/index.html)可以听到同一次录音中的启动、运转与停机。试着把缝纫机按住 0.5 秒、2 秒和 6 秒，比较针脚从慢到快的过程。换成台锯，松开后还可以听到约 9 秒的降速声。中段支持循环，按 Esc 立即停止。

[雨天的窗边](examples/window.html)可以用数字键 1 和 2 在两份公寓录音间交叉淡化。作者分别记录了[关窗](https://bigsoundbank.com/apartment-closed-window-s2387.html)和[开窗](https://bigsoundbank.com/apartment-open-window-s2388.html)声景。两段已独立调整响度，适合比较音色和空间感。请保留 `packs/city` 中的两条音轨。

[连续实录对比](examples/field.html)每 6 秒换一组。每组先听单声重复，再听原录音中的一段连续声音。综合响度按组匹配。两者使用不同片段，收音条件也可能影响听感。用下方的「按住试听」试不同长度，松开后保留自然尾声。这个交互模式会循环拼接两段录音。

[全库搜索](examples/packs.html)可同时查找核心音效和扩展包。粘贴文件名，如 `fauna_crow_caw-03.wav`，可以直接定位到对应版本。选「城市长音」可筛选室内、工业设备、街道、轨道和水上交通。选「机械生活」再点「门与锁」，便可切换铰链和关门声的多个版本。试听时可以拖动长音进度条、查看署名和打开原文件。请保留目录结构。独立扩展 ZIP 自带一个本地 `index.html`。

## 收录清单

核心库保留了部分听感接近的 Kenney 录次，包括草地和水泥脚步。要强调换地面时的差别，可用[按地面和步态分类的独立录音](packs/foley/README.md)。

在 [catalog.csv](catalog.csv) 里按事件、标签、版本、作者或时长搜索。每行对应一个可选文件。多来源混音用竖线分隔各项来源。`source_sha256` 优先列出原始音频或下载副本的校验值，仅记录整包的素材列出原始压缩包的校验值。`sha256` 始终指向当前成品。

共有 **1,601 条可选声音**，含 515 类事件的 1,522 条短音和 79 条长音（78 条环境声、1 条线圈拾音）。这里统计的是游戏用素材条目，部分来自同一份原始录音的不同区间。对比混音、交互循环、视频取声实验以及使用单独授权的铁匠铺录音均不重复计入。

| 素材 | 数量 | 试听与来源 |
| --- | ---: | --- |
| 核心库 | 317 | [离线试听](examples/library.html) · [出处](game-sfx-engineer/references/sources.md) |
| 连续实录 | 19 | [按住试听与对比](examples/field.html) · [处理与来源](packs/field/README.md) |
| 动作拟音 | 497 | [听脚步、衣料与碰撞](packs/foley/listen.html) · [来源](packs/foley/README.md) |
| 机械生活 | 358 | [听车辆、工具与生活互动](packs/motion/index.html) · [来源](packs/motion/README.md) |
| 持续动作 | 7 | [按住试听](packs/held/index.html) · [接入与处理](packs/held/README.md) |
| 动物鸣叫 | 37 | [猫狗、牲畜和野鸟](packs/fauna/index.html) · [来源与剪辑](packs/fauna/README.md) |
| 奇幻界面 | 193 | [听魔法、科幻与游戏反馈](packs/arcana/index.html) · [来源](packs/arcana/README.md) |
| 体育实录 | 74 | [逐条试听](packs/sports/index.html) · [五项挑战](examples/sports.html) · [来源与复现](packs/sports/README.md) |
| 钢琴力度 | 20 | [同音四种力度与连拾反馈](packs/piano/index.html) · [分层与来源](packs/piano/README.md) |
| 自然环境 | 50 | [长音播放器](examples/packs.html) · [来源和剪辑](packs/nature/README.md) |
| 城市长音 | 29 | [听室内、工业、街道和列车](packs/city/index.html) · [来源和剪辑](packs/city/README.md) |

长音合计 91 分 5 秒，每条 22–115 秒，70 条做了循环处理。[雷响雨至](packs/nature/nature_storm_onset.ogg)、[车厢渐响](packs/city/city_moscow_metro.ogg)和[线圈拾取的脉冲](packs/city/city_coil.ogg)保留时间变化，适合单次播放。长音成品为 48 kHz 立体声 Ogg Opus。部分录音来自公开 AAC 副本，转码无法恢复原始录音细节。具体获取路径、许可和剪辑记录见[自然清单](packs/nature/sources.json)与[城市清单](packs/city/sources.json)。

## 核心版

核心版收录 **87 类事件、317 条 CC0 音效**。原创代码及文档采用 [MIT](LICENSE)，声音的许可和出处见[音频说明](game-sfx-engineer/AUDIO.md)。另有三段独立统计的立体声视频样本，[Albany 鸟鸣](research/video-demo/albany_birdsong.wav)、[鸥鸣拍岸](research/video-demo/mission-creek-gulls-waves.wav)和[林间风声](research/video-demo/darke-lake-wind.wav)。

30 秒串听每隔 6 秒换场，依次是五种路面、探索旧屋、奇幻遭遇、太空舱和桌游。点击[素材库](examples/library.html)顶部的场景名称可逐段试听，再通过分类和搜索找到单个 WAV。

![按分类筛选与试听](examples/library-preview.png)

## 先玩，再比较

[五项挑战](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=zh-CN)、[月下拼刀](https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=zh-CN)、[UNDERRUN](https://zhuxu317.github.io/AI_Sound_Skill/examples/underrun.html?lang=zh-CN) 和 [纸牌 21 点](https://zhuxu317.github.io/AI_Sound_Skill/examples/cards.html?lang=zh-CN) 支持十种语言。按 **1** 听原版或合成声，按 **2** 听 Skill。五项挑战还可按 **R**，用另一种音效重放刚才的一球。离线时直接打开 `examples/` 里的 `sports.html`、`duel.html`、`underrun.html` 或 `cards.html`。

[32 秒演示](examples/showreel.mp4?raw=true) 用八个场景分别对比两种声音。各场景按相同的动作顺序播放两次，每次 2 秒。[查看时间点与录音出处](examples/showreel-credits.md)。

## 三种音源对比

[这段 15 秒试听](examples/compare.wav?raw=true) 对应下表和工作台里的三种音源。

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

## 使用 Codex 和 Claude Code

下载一个安装包，解压后将整个 `game-sfx-engineer/` 文件夹放入下表中的目录。保留已有安装中的自定义内容。

| 工具 | 个人安装目录 | 调用 |
| --- | --- | --- |
| Codex | `~/.codex/skills/` 或 `$CODEX_HOME/skills/` | `$game-sfx-engineer` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/` | `/game-sfx-engineer` |

例如，在 Claude Code 的项目会话里输入 `/game-sfx-engineer 给这场篮球赛加上真实的运球声和球鞋急停声`。

| 文件 | 内容 |
|---|---|
| `game-sfx-engineer.zip` | 仅核心 Skill，含 317 条声音 |
| `game-sfx-engineer-full.zip` | Skill 和所有已收录扩展，可直接使用 `search --extras` 与 `ambience` |
| `AI_Sound_Skill.zip` | 项目源码、试听页、处理后的音频、清单和测试，解压后从 `index.html` 开始 |
| `AI_Sound_Skill-listen.zip` | 7 个离线试听页，适合先体验声音和交互 |
| `SFX-rooms.zip` | 6 份处理后的空间响应、卷积混响脚本、独立示例和来源记录 |

在仓库根目录用 Python 3.9 或更新版本生成独立安装包。脚本只收录指定的代码、文档和三个已核查的 CC0 素材目录，生成 ZIP 和同名 SHA-256 校验文件。在 macOS 或 Linux 上为 Codex 安装时可执行以下命令，已有同名目录时会跳过安装。

```sh
python3 tools/package_skill.py
skills="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$skills"
test -e "$skills/game-sfx-engineer" || python3 -m zipfile -e dist/game-sfx-engineer.zip "$skills"
```

Codex 示例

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
python3 game-sfx-engineer/scripts/sfx.py search --extras @fauna
python3 game-sfx-engineer/scripts/sfx.py search --extras @sports 乒乓球
python3 game-sfx-engineer/scripts/sfx.py build --extras sport_basket_pound sport_soccer_drive sport_tennis_sweet sport_ping_smash --out power.js
python3 game-sfx-engineer/scripts/sfx.py search --extras @piano D5
python3 game-sfx-engineer/scripts/sfx.py build --extras fauna_cat_meow fauna_cat_purr --out build/cat.js
python3 game-sfx-engineer/scripts/sfx.py build --extras held_sewing_machine held_hair_dryer --out build/held.js
python3 game-sfx-engineer/scripts/sfx.py ambience 街道车流
python3 game-sfx-engineer/scripts/sfx.py ambience city_clockroom --out build/clockroom
python3 game-sfx-engineer/scripts/sfx.py build --extras field_single field_short field_long --out build/takes.js
```

游戏中的固定动画可以匹配一段独立实录。需要由用户控制时长时，使用[连续录音包](packs/field/README.md)里的 `hold.js`、`dynamic.wav` 和 `loop.json`。环境长音使用独立的 `ambience.json` 文件与 `sfx.py ambience` 命令，保留立体声及循环标记。用 `--out` 可以把筛选出的音频和出处一起复制到游戏目录。

## 许可与署名

精简版和完整版均使用 CC0 音效。[按来源查看作者和原作](CREDITS.md)，或在[逐条清单](catalog.csv)中搜索文件名。独立发布的三个 `-NC.zip` 扩展包包含仅限非商用的录音，分享相关录音或混音时须保留署名及许可信息。[查看使用范围和署名示例](AUDIO.md#noncommercial)。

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

运行 `python3 tools/build_examples.py` 可从 `tools/templates/` 重建示例并生成 `dist/AI_Sound_Skill-listen.zip`。这个试听包有七个中文命名的网页，解压后从「01 打开音效库.html」开始。

```sh
python3 tools/build_examples.py
python3 tools/build_packs.py --archives
python3 tools/catalog.py
python3 -B -m unittest discover -s tests -v
node --test tests/*.test.cjs
# 下列开发检查需要本机可用的 Playwright 和 Chromium
node tests/browser.cjs
node tests/listening-pack.cjs
node tests/field.cjs
node tests/window.cjs
node tests/held.cjs
node tests/rooms.cjs
node tests/jump.cjs
node tests/piano.cjs
# 可选，按原速依次播放 8 × 10 × 3 种跳跃组合
node tests/jump.cjs --all
node tests/packs.cjs
# 在已另外安装 Playwright WebKit 和 Firefox 的环境中运行跨引擎检查
node tests/compat.cjs
# 可选的长时间测试，逐条静音、原速播放，检查实际结束事件和解码时长
node tests/duration.cjs
node tests/duration.cjs --short
# 生成四款单文件游戏并验证多语言和操作
python3 tools/build_sports.py
node tests/games.cjs
# 用游戏画面和音效重建 32 秒演示、封面和音轨，需安装 FFmpeg
node tools/demo.cjs
# 仅重新生成演示动图可用 PREVIEWS_ONLY=1 node tools/demo.cjs
# 根据 WAV 生成音效库试听波形和来源索引
node tools/gallery.cjs
# 另行生成 15 秒三种音源对比
node tools/preview.cjs
node tools/tour.cjs
```

测试覆盖音频格式、采样起音、来源映射、构建一致性、去重复、并发、静音、取消排程和浏览器实际渲染。离线 Chromium 测试覆盖窄屏视口。跨引擎检查另用 Playwright 的 WebKit 与 Firefox，阻止外部网络请求。仍需在 Safari 应用、真实手机和扬声器上复听。

在空目录中生成一套本地发布包。脚本只打包已列出的文件，在独立目录中重建试听页、核对本地来源记录并运行 Python 测试。输出包含完整源码 ZIP、两个版本的 Skill、离线示例、各扩展 ZIP 和逐条目录。

```sh
python3 -B tools/release.py --out dist/release
cd dist/release
shasum -a 256 -c SHA256SUMS
```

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

## English quick start

Game SFX Engineer uses field recordings and foley for realistic sound effects in Codex and Claude Code. Download and extract the full project. Open `index.html` in a browser to hear the core library. Open [the full catalog](examples/packs.html) to audition alternate takes and long ambience tracks. Keep `packs/`, `game-sfx-engineer/` and `examples/` together. Try [hold and release](packs/held/index.html), [takeoff and landing](packs/foley/steps.html#jump), [piano dynamics](packs/piano/index.html) or [six acoustic spaces](packs/rooms/index.html). Use a low initial volume.

The command-line tools need Python 3.9 or later. In the project root, try these examples with new output paths.

```sh
python3 game-sfx-engineer/scripts/sfx.py search --extras door
python3 game-sfx-engineer/scripts/sfx.py build --extras motion_door_latch motion_door_slam --wav --out build/doors
python3 game-sfx-engineer/scripts/sfx.py ambience city_clockroom --out build/room
```

For [Claude Code](https://code.claude.com/docs/en/skills), place `game-sfx-engineer` under `~/.claude/skills/` and invoke `/game-sfx-engineer`. For Codex, place the `game-sfx-engineer` directory under `$CODEX_HOME/skills/` or `~/.codex/skills/`. Add optional packs under `game-sfx-engineer/optional/<pack-name>/` with the manifest next to its audio files. The [inventory](catalog.csv) includes source URLs, authors, edit references and SHA-256 digests. The [MIT License](LICENSE) covers the original code and docs. See [audio rights](AUDIO.md) for the CC0 sounds and [contributing](CONTRIBUTING.md) for the review process.
