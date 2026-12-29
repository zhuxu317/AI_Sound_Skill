# 钢琴力度 · Meta Piano

在[钢琴试听页](index.html)点一个格子，按「同音四档」对比同一琴键的音头和余韵。按「连拾五枚」听当前力度下五个音依次上行。手机如限制连续播放，可直接点按各个格子。

## 选择力度

这里有 5 个音高，每个音高有 4 份不同力度的源文件，共 20 份。每个文件单独对应一个事件，避免随机把轻触换成重击。每个力度层只有一个版本，适合物品拾取、菜单确认、解锁与连击。在其他写实动作上优先匹配现场录音。

| MIDI 力度 | 层 | C4 | G4 | D5 | E5 | G5 |
|---|---|---|---|---|---|---|
| 1–31 | 很轻 | piano_c4_pp | piano_g4_pp | piano_d5_pp | piano_e5_pp | piano_g5_pp |
| 32–63 | 稍轻 | piano_c4_mp | piano_g4_mp | piano_d5_mp | piano_e5_mp | piano_g5_mp |
| 64–95 | 稍强 | piano_c4_mf | piano_g4_mf | piano_d5_mf | piano_e5_mf | piano_g5_mf |
| 96–127 | 很强 | piano_c4_ff | piano_g4_ff | piano_d5_ff | piano_e5_ff | piano_g5_ff |

在完整项目根目录打包单个琴键。按实际需要选择音符，可以减少游戏加载的数据量。

```sh
python3 game-sfx-engineer/scripts/sfx.py build --extras piano_d5_pp piano_d5_mp piano_d5_mf piano_d5_ff --out build/d5.js
```

在页面中加载生成的脚本，在第一次点击时调用 `await player.unlock()`。传入 1–127 的力度可在四组录音之间切换。

```js
const player = GameSFX.create({volume: 0.45});
function reward(velocity) {
  if (!Number.isInteger(velocity) || velocity < 1 || velocity > 127) return;
  const layer = ['pp', 'mp', 'mf', 'ff'][Math.floor(velocity / 32)];
  return player.play('piano_d5_' + layer);
}
```

## 取材和复现

音源为 Meta Creative Audio 的 [Meta Piano](https://github.com/facebookincubator/Meta-open-sound/tree/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-piano)。[乐器目录中的许可](https://github.com/facebookincubator/Meta-open-sound/blob/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-piano/LICENSE)和[独立乐器清单](https://github.com/facebookincubator/Meta-open-sound/blob/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-piano/manifest.json)均注明 CC0 1.0。未选用采用单独条款的 Oculus Audio Pack。

取自该目录的 Ogg Opus 版本。输出为 48 kHz 单声道 PCM16，转为 WAV 不会恢复有损编码丢失的信息。保留完整时长和原音高。85 Hz 高通后，按前 250 毫秒的均方根电平调整各档的整体增益，上限为 +10 dB，样点峰值不超过满幅的 0.68。开头 16 个采样点渐入，最后 150 毫秒渐出。部分尾音较轻，同音不同力度的波形也会很接近。

[来源表](sources.json)固定提交与原始 SHA-256，[剪辑记录](edits.json)列出每条录音的帧数、增益、力度区间和校验值。下载对应提交的 `systems/instruments/meta-piano/`，保留 `README.md`、`LICENSE`、`manifest.json` 和 `ogg/` 中列出的 20 个文件。用 Python 3、NumPy、FFmpeg 从本包目录运行以下命令，脚本仅读取本地文件。

```sh
python3 prepare.py /path/to/meta-piano --out rebuilt
```
