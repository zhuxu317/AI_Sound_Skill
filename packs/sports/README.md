# 体育实录

[打开本地试听](index.html) · [逐项来源](selection.json) · [逐条剪辑记录](edits.json)

9 个项目，25 类声音，74 个不同 WAV。篮球、足球、网球、乒乓球、高尔夫可用于五合一小游戏。另有台球、保龄球、棒球和羽毛球。乒乓球区分厚胶拍、硬木拍、普通球拍、落台和对打。连续运球和对打片段可用于过场。由物理引擎控制球的游戏请用单次接触声，以免重复。

全部 24 条来源均标注 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。作者、来源网页、下载地址与文件摘要保留在 selection.json。BigSoundBank 使用原 WAV，Freesound 使用原作者页面公开的 HQ MP3 版本。转为 48 kHz 单声道 PCM16 不会恢复有损压缩丢失的频率。足球球网为接触式麦克风录音。木杆挥击为影视拟音。项目对新增音频剪辑也采用 CC0，脚本与说明采用 MIT。

## 击球力度

仓库中的五项挑战小游戏默认使用强击。按 T 切换，或用「连听四项」按普通、强击的顺序试听。游戏中依据触球速度或冲量选择一档，每次只触发一个接触声。球网、落台和球鞋接触按各自时机播放。

| 运动 | 普通接触 | 强击 | 录音选择 |
|---|---|---|---|
| 篮球 | `sport_basket_bounce` | `sport_basket_pound` | 球馆地板上的四次运球 |
| 足球 | `sport_soccer_kick` | `sport_soccer_drive` | 户外带球射门中的四次踢击 |
| 网球 | `sport_tennis_hit` | `sport_tennis_sweet` | 发球录音中四次清脆的拍线声 |
| 乒乓球 | `sport_ping_hit` | `sport_ping_smash` | 连续对拉中的四次清晰触球 |

“甜区”和“扣杀”是游戏动作标签。原始录音没有测量击球点及球速。重击层来自不同的接触录音，增加了瞬态均衡、并行饱和与短反射。篮球和足球还从录音本身提取低频共鸣。剪辑方法见 prepare.py。

在项目根目录执行以下命令。

```sh
python3 game-sfx-engineer/scripts/sfx.py search --extras 乒乓球
python3 game-sfx-engineer/scripts/sfx.py build --extras @sports --out sports.js
```

如需从原始录音重剪，可按 selection.json 的 download 链接把文件存成 original 所列文件名。安装 NumPy 和 FFmpeg 后运行 `python3 prepare.py 原始文件目录`。脚本先检查输入文件的 SHA-256，再定位每一击的起音并淡出尾部。重剪时 FFmpeg 版本可能使结果有细微差异。
