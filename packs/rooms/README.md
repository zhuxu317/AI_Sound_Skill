# 同一声，换个空间

先打开 [index.html](index.html)，用敲木块、水泥脚步、玻璃轻响或开门声试听六处空间。点「原声 → 空间声」会用同一个录次播放两次，关闭随机音高变化，并按整段声音的总能量配平。空间波形按各自时长绘制，标注剪辑后的回响能量累计达到 90% 所需的时间。该数值只描述本包的处理结果，不能当作房间的混响时间 RT60。

这些 WAV 用作卷积效果器的混响输入。作品页提供的 HQ MP3 试听副本已有损压缩。房间、拾音位置、激励和器材都会影响结果。适合给游戏添加空间感，不适用于声学测量。气球脉冲录音经过削弱直达声等处理，播放示例时始终另有一条原声通路。

| 空间 | 作者和作品页 | 处理后的声道 | 用途 |
|---|---|---|---|
| 卧室 | [Sadiquecat](https://freesound.org/people/Sadiquecat/sounds/814342/) | 单声道 | 短促室内反射 |
| 浴室 | [Nox_Sound](https://freesound.org/people/Nox_Sound/sounds/585741/) | 立体声 | 小空间里的脚步 |
| 楼梯间 | [thesummerblues1984](https://freesound.org/people/thesummerblues1984/sounds/818246/) | 单声道 | 有金属共鸣的短回响 |
| 音乐厅 | [johnnyguitar01](https://freesound.org/people/johnnyguitar01/sounds/416177/) | 立体声 | 舞台前方到混音区 |
| 停车场 | [modusmogulus](https://freesound.org/people/modusmogulus/sounds/843277/) | 立体声 | 宽阔的地下空间 |
| 教堂 | [jmuehlhans](https://freesound.org/people/jmuehlhans/sounds/220752/) | 单声道 | 长尾声 |

这六个 Freesound 作品页均标注 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。[sources.json](sources.json) 列出实际使用的试听副本 URL、SHA-256、作者与处理区间。[rooms.json](rooms.json) 另含输出 WAV 校验值与增益。示例中的四条原声来自核心 CC0 库，各自的来源嵌在网页的 `GameSFXBank.sources` 中。随附程序采用 MIT。与主库的音效文件分开统计。

## 游戏接入

在此目录使用 Python 3 运行。打包阶段只需标准库。命令将写入新文件，保留已有输出。

```sh
python3 bundle.py
python3 bundle.py stairs church --out rooms.js
```

先加载 `rooms.js`，再加载用 `sfx.py build` 生成的游戏音效脚本。以下示例在用户首次点击后执行，假设选入了 `wood` 这个事件。

```js
const ctx = new AudioContext()
await ctx.resume()
const bus = await GameSFXRooms.create(ctx)
const player = GameSFX.create({context: ctx, output: bus.input, volume: 0.4})
bus.select('stairs', 0.38)
player.play('wood')
```

`bus.select(id, mix)` 的第二个参数控制混合比例，0 为原声，1 只听混响。建议先在 0.25 至 0.5 之间试。切换空间会清空上一个空间的尾音，宜在安静处切换。用 `bus.select(null)` 恢复原声。菜单提示音可以单独走原声通路。留出叠加余量，检查多个动作同时发生时的总线电平。退出场景时调用 `player.dispose()` 和 `bus.dispose()`，最后由创建音频上下文的代码关闭它。

## 离线重建

取得 [sources.json](sources.json) 列出的 `download` 文件，按 `original` 保存至同一目录。用安装了 NumPy、SciPy 以及 FFmpeg 的环境运行。

```sh
python3 prepare.py /path/to/previews --check
python3 prepare.py /path/to/previews --out /path/to/new-folder
```

先核对 MP3 副本的 SHA-256，再以 48 kHz 解码。以解码后的采样帧为单位，从 `start_frame` 开始保留 `frames` 帧。使用 100 Hz 高通，抑制开头几毫秒的直达声，保留反射的相对时间，淡出尾部并导出 PCM16。用 100 Hz–10 kHz 等倍频程能量校准卷积增益。不同 FFmpeg 版本的解码与重采样可能产生末位差异。完整项目还可从根目录运行 `python3 tools/build_examples.py` 重建独立示例。
