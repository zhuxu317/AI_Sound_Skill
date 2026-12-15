# 连续录音与可变时长播放

这个可选包包括 19 条游戏用的录音片段。每条都直接截自源文件，保留片段内部原有的声音和停顿。单声与短、中、长段均有独立版本。另有一个经过拼接的 `dynamic.wav`，仅用于可变时长播放，不计作第 20 条现场录音。

## 试听方法

完整项目中打开 `examples/field.html`。第一栏每组先播 A，再播 B。A 依照 B 中主要起音的大致位置排列同一条单声，B 为原文件中的连续片段。后一栏按住按钮或空格键，可以听到起段、延续和松开的余响。在独立安装包中打开 `index.html` 可浏览 19 条音频。

| 分组 | A 与 B 的综合响度 | A 录音 | B 连续片段 |
| --- | --- | --- | --- |
| 短段 | −25.5 LUFS | C_31P 中的单声 | C_34P |
| 中段 | −24.0 LUFS | C_31P 中的单声 | C_36P |
| 长段 | −24.0 LUFS | C_28P 中的单声 | C_27P |

响度使用 FFmpeg EBU R128 分别测量完整片段。不同录音可能还包含收音位置、增益、环境反射等差异，不能把听到的全部变化归因于持续时间。源包本身为作者整理后的版本，一些波峰已触及数字满幅。这里保留原有质感，没有恢复被削掉的细节。

## 游戏接入

在仓库根目录可运行下面的命令。独立解压的包可直接用 `--pack` 指向其 pack.json。

```sh
python3 game-sfx-engineer/scripts/sfx.py search @field --extras
python3 game-sfx-engineer/scripts/sfx.py build field_single field_short field_long --pack packs/field/pack.json --out build/field.js
```

交互播放需要 `hold.js`、`dynamic.wav` 和 `loop.json`。将动态声音和时间标记随游戏一起预载，使用同一个 AudioContext。示例中的 buffer 是解码好的 AudioBuffer，timing 是解析后的 loop.json，effectsBus 是游戏的总音量节点。将松开事件与取消或暂停区分开。单文件游戏可参考仓库中的离线试听页。

```js
let voice;
function onPress() {
  if (voice?.state === 'playing') return;
  voice?.stop();
  voice = GameAudioHold.start(context, buffer, timing, effectsBus);
}
function onRelease() { voice?.release(); }
function onPause() { voice?.stop(); }
```

循环由两段来源清晰的录音剪辑而成。脚本从起始部分连续进入循环区，在松开后选邻近的衔接点淡入尾音。这能避免松开后整段仍在播放。长按数秒后可能听出循环规律。请在实际游戏中试短按、长按、拖出界面、失焦、暂停与静音。

## 来源与复现

素材取自 [The Free Firearm Sound Library](https://opengameart.org/node/21826)，录制者为 Ben Jaszczak、Brian Nelson、Kevin Heras 和 Matthew Nanney。源页标为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。项目对有权处置的音频剪辑与混音贡献采用 CC0 1.0。代码和文档采用 MIT。项目清单逐条记录源文件名、区间和校验值。

立体声对比用 48 kHz PCM16，单声道游戏包另作合并和峰值调整。重建需作者的 Prepared SFX Library.7z、本地解压目录、NumPy、SciPy 和 FFmpeg。执行 `python3 tools/prepare_field.py 包路径 解压目录` 可生成游戏素材、互动页面和 dist/field 下的对比 WAV。作者原始压缩包与完整录音均不随项目交付。
