# 持续动作

打开同目录的 [index.html](index.html)，按住橙色按钮听运转声，松开听原录音里的停止过程。每一项来自一次实录。中间的持续声经过剪接和交叉淡化，任意按住时长由播放器组合。连续运行超过一个周期时会听到重复。很短的点按可能从启动直接过渡到停机。

## 用在游戏里

在项目根目录运行以下命令。若已将独立包安装到 Skill 的 `optional/held/`，也可用该 Skill 的 `scripts/sfx.py`。

```sh
python3 game-sfx-engineer/scripts/sfx.py build --extras held_sewing_machine --out machine.js
```

在页面中加入 `<button id="machine">按住缝纫</button>` 与 `<script src="machine.js"></script>`，随后运行以下脚本。

```js
const button = document.querySelector('#machine')
button.style.touchAction = 'none'
let player, motor
button.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return
  button.setPointerCapture(e.pointerId)
  player ??= GameSFX.create({volume: 0.42})
  player.unlock().catch(() => player.stopAll())
  motor = player.hold('held_sewing_machine')
}
button.onpointerup = button.onlostpointercapture = () => motor?.release()
button.onpointercancel = () => player?.stopAll()
window.addEventListener('blur', () => player?.stopAll())
```

用 `handle.release()` 听停机尾声，`handle.stop()` 快速淡出，`player.stopAll()` 在重置场景时停止全部声音。普通的 `play(id)` 会从头到尾播放一次。按键松开事件只需触发一次。请在暂停、指针取消或离开场景时清理持续声。

## 音频与来源

[逐件来源与剪辑点](sources.json)含音频下载地址、作者页面、原文件 SHA-256 及原生采样帧。吹风机录音来自 Pierre SIBANARCO，其余录音来自 Joseph Sardin。原始素材以 [CC0 1.0](https://bigsoundbank.com/licenses.html) 发布于 BigSoundBank。成品为单声道 PCM16 WAV，保留原采样率和启动、停机瞬态。电机转速与声音的变化来自录音。吹风机取低档起转和回到低档后的停机，跳过中间的换档过程。台锯空转的停止段接近 9 秒。各段响度与真实声压没有对应关系。

每个 WAV 在 [pack.json](pack.json) 内有一条 `sustain` 记录，单位为秒。按下时从头播放，在 `[loopStart, loopEnd)` 间重复。松开时，在 `fade` 秒内从当前位置过渡到 `tailStart` 开始的录音结尾。整段 WAV 按顺序播放也可以直接听到收尾。在其他引擎中导入时，按采样率换算到最接近的整帧。请勿把整段 WAV 当作无缝循环。

## 复现

按 `sources.json` 的 `download` 获取各原件，保存到自选目录，文件名使用对应的 `file`。使用 Python 3、NumPy 和 SciPy 运行以下命令。部分 BWF 文件会提示跳过非音频元数据块。

```sh
python3 prepare.py /path/to/masters --check
python3 prepare.py /path/to/masters --out /path/to/new-folder
```

`frames` 里的区间为从 0 计数的左闭右开原件帧号。脚本保留 `trim_start` 到 `loop_end`，循环末端交叉混入 `loop_start` 后的 `crossfade` 帧，下一个循环从该窗口之后继续。随后衔接 `release_start` 到 `trim_end`。去除直流分量，首尾短淡化，按持续段电平和全段峰值中的较低增益缩放，峰值上限为 −4 dBFS。最后从项目根目录运行 `python3 tools/build_examples.py` 更新内嵌的试听页。
