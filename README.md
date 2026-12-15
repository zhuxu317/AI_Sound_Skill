# AI Sound Skill

给 Codex 做游戏用的音效工具。用同一组脚步、挥动、刀剑碰撞、枪声和拾取动作，比较简单电子声、分层合成与实录采样混音。三个示例都能离线打开，运行时不需要 API、服务器或外部音频文件。

**[先听 15 秒对比](examples/compare.wav)**　·　[三种音源对比](examples/listen.html)　·　[落球实验](examples/drop.html)　·　[48 条音效与出处](examples/library.html)

在 GitHub 上下载对应文件后直接打开。每个 HTML 都是完整的独立示例。建议先调低音量。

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
3. 在 [素材库](examples/library.html) 搜索「金属」、`glass` 或作者名，点编号逐条听，再点「↓ WAV」下载当前变体。这里展示的是编辑后的样本，游戏播放器还会改变音高、远近与声像。

## 在 Codex 里使用

将 [game-sfx-engineer](game-sfx-engineer) 整个目录放到 Codex 的 skills 目录。macOS 或 Linux 可在仓库根目录执行以下命令。它会跳过已存在的同名目录。

```sh
skills="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$skills"
test -e "$skills/game-sfx-engineer" || cp -R game-sfx-engineer "$skills/"
```

在新的游戏对话中可直接这样说。

> 用 $game-sfx-engineer 改进这个游戏的打击感。空挥只保留破风声，碰到不同材质时播放对应的撞击声。保留单文件 HTML 和静音设置，给我听修改前后的同一段动作。

## 在项目中直接调用

打包工具需要 Python 3.9 或更高版本。游戏端只需要浏览器的 Web Audio。也可以导出 WAV 交给已有引擎。

```sh
SFX=game-sfx-engineer/scripts/sfx.py
python3 "$SFX" search
python3 "$SFX" build shot metal --out build/action.js
python3 "$SFX" build shot metal --mode synth --out build/compact.js
python3 "$SFX" build metal swing step --wav --out build/native
```

只打包枪声和金属碰撞时，默认录音版约 732 KB，纯合成版约 21 KB。可用 `--variants 2` 减少录音数量。将 `<!--SFX_BUNDLE-->` 放在模板中，再用 `--template` 和 `--out` 生成单文件 HTML。

- [Skill 的工作流程](game-sfx-engineer/SKILL.md)涵盖触发时机、材质选择和验收。
- [浏览器接入示例](game-sfx-engineer/references/web-audio.md)涵盖首次手势、混音、限流和销毁。
- [扩展音效包](game-sfx-engineer/references/sources.md)说明如何导入自己的录音或已获授权的生成音频。PCM16 WAV 可直接处理，其他格式可使用本机 FFmpeg。

## 音效与署名

内置 13 类共 48 条单声道 PCM16 WAV。每类有 3–4 条变体。另有 8 类程序合成配方，每类 4 种变体。音效作为游戏素材使用，未接入在线生成服务。

| 素材来源及原作者 | 使用范围 | 发布页许可 |
| --- | --- | --- |
| [Fantasy Sound Effects / Tinysized SFX](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx) · Vehicle / Jan Schupke | 金属、挥动、脚步、按键、拾取、水滴、碎屑 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [The Free Firearm Sound Library](https://opengameart.org/node/21826) · Ben Jaszczak、Brian Nelson、Kevin Heras、Matthew Nanney | 游戏枪声、爆炸层 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Impact Sounds](https://kenney.nl/assets/impact-sounds) · Kenney | 木块、木板、玻璃、石头、软垫 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

[核心素材清单](game-sfx-engineer/assets/core/pack.json)与 [Kenney 清单](game-sfx-engineer/assets/kenney/pack.json)逐条记录原文件名、剪辑来源和处理方式。爆炸是录音与程序化低频的混合。生成的 JS 会保留用到的来源信息，可通过 `GameSFXBank.sources` 查看。上表许可说明针对所引用的素材。

## 复现与检查

```sh
python3 tools/build_examples.py
python3 -B -m unittest discover -s tests -v
node --test tests/*.test.cjs
# 下列开发检查需要本机可用的 Playwright 和 Chromium
node tests/browser.cjs
node tools/preview.cjs
```

测试覆盖音频格式、采样起音、来源映射、构建一致性、去重复、并发、静音、取消排程和浏览器实际渲染。浏览器检查采用离线 Chromium，包括窄屏视口。Safari、真实手机和扬声器听感还需单独确认。

仓库已经包含处理后的音频。若要重做核心录音，可使用安装了 NumPy、SciPy 的 Python 环境运行 `tools/prepare_core.py`，传入原版 tinysized.zip 和已解压的 Prepared SFX Library 目录。常规打包与试听不需要这些原始大文件。
