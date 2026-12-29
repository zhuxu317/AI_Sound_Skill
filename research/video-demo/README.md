# 从 CC0 自摄视频中取得的三段现场声

## Mission Creek 鸥鸣与拍岸声

[试听 4 秒 WAV](mission-creek-gulls-waves.wav) · [取声与再分发核查](../video-cc0.md)

查证日期为 2026-12-15。作者 **Extemporalist** 在 [原片说明页固定版本](https://commons.wikimedia.org/w/index.php?title=File:After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm&oldid=948987582) 将作品标为自制，明确写明音轨有鸥鸣和浪声，并对整份文件声明 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。[作者声明](https://commons.wikimedia.org/w/index.php?title=User:Extemporalist&oldid=154286631)也说明其作品进入公有领域。

## 来源与剪辑

- [原片 WebM](https://upload.wikimedia.org/wikipedia/commons/b/ba/After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm) 为 *After Sunset on the Sandbar at the Mouth of Mission Creek*，文件页标注日期为 2016-03-06。音轨为 48 kHz 立体声 Opus。
- 取原片第一条音轨的 **00:12.000–00:16.000**。按解码后的采样帧从零计数，保留区间 `[576000, 768000)`。
- 用二阶 70 Hz 高通减轻低频隆隆声，首尾分别淡入 40 毫秒、淡出 100 毫秒，再增加 24 dB 增益。保留左右声道，未混入其他声音。
- 输出为 48 kHz、16 位双声道 PCM WAV，共 192,000 帧。实测综合响度约 −21.1 LUFS，真峰值约 −3.4 dBTP。分声道复听时，右侧鸥鸣更突出，左侧水声更突出，未听到人声或音乐。适合作湖边短音景，未做无缝循环。

## 文件核验

| 文件 | 字节数 | SHA-256 |
|---|---:|---|
| 原片 WebM | 60,428,628 | `76a0ff6efca9f129e8a3888225abc0b5921ee69a9a206d6e9d739a13dab07a03` |
| 演示 WAV | 768,044 | `f933132e381083212f50bb042e283d2865641068348635604895e95c14d56442` |

原片 SHA-1 为 `41dc38223216b989fead1381d8b49cb08983b00d`，与 [Commons 文件页的校验值](https://commons.wikimedia.org/wiki/File:After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm#structured-data) 一致。固定版本链接锁定的是文件说明，核对原片内容请使用上表的哈希。

## 复现剪辑

将原片按原文件名保存到空目录，使用 FFmpeg 9.0 执行下列命令。不同版本或平台的解码和浮点运算可能产生少量差异。

```sh
ffmpeg -v error \
  -i After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm \
  -map 0:a:0 -vn \
  -af "atrim=start_sample=576000:end_sample=768000,asetpts=PTS-STARTPTS,highpass=f=70:p=2,afade=t=in:ss=0:ns=1920:curve=hsin,afade=t=out:ss=187200:ns=4800:curve=hsin,volume=24dB" \
  -ar 48000 -ac 2 -c:a pcm_s16le -map_metadata -1 -fflags +bitexact \
  mission-creek-gulls-waves.wav
```

## Darke Lake 林间风声

[试听 4 秒 WAV](darke-lake-wind.wav) · [处理参数和 SHA-256](darke-lake-wind.json) · [原始文件页](https://commons.wikimedia.org/w/index.php?title=File:Overlooking_Driftwood_on_a_Late_Winter_Evening_at_Darke_Lake,_in_BC_Canada.webm&oldid=748272452)

作者 Extemporalist 标注自制和 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，并明确说明背景为风吹树林。选用第 20 至 24 秒，70 Hz 高通后增加 26 dB，首尾淡入淡出，保留立体声。成品为 48 kHz、16 位 PCM，约 −22.8 LUFS。原音轨为有损 Opus，较大的增益也会放大底噪。这是短试听片段，未处理成无缝循环。

## 澳大利亚 Albany 鸟鸣

[试听 16 秒 WAV](albany_birdsong.wav) · [处理参数和 SHA-256](albany_birdsong.json) · [作者的作品页](https://commons.wikimedia.org/w/index.php?title=File:Birdsong_at_the_Australian_Wildlife_Park%2C_Albany.webm&oldid=1297597562)

Aliceinthealice 标明自制与 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。原片说明明确记录鸟鸣。取 [原始 WebM](https://upload.wikimedia.org/wikipedia/commons/f/fe/Birdsong_at_the_Australian_Wildlife_Park%2C_Albany.webm) 的 1.5–17.5 秒，跳过起始处一次语音检测响应。原声为 48 kHz 立体声 Opus。二阶 95 Hz 高通，开头 40 毫秒淡入，结尾 100 毫秒淡出，增加 16.2 dB 增益。已核对画面、声音类别、声道和峰值，尚待人工复听。

## 共用取声脚本

[video_clip.py](../../game-sfx-engineer/scripts/video_clip.py) 只读取已获准的本地文件。使用方法见 [Skill 的声源说明](../../game-sfx-engineer/references/sources.md)。两条文件都记录原片和成品哈希。用该脚本从相同原片重建 Mission Creek 选段时，生成的 WAV 与上方 FFmpeg 命令的成品逐字节相同。详见 [Mission Creek 取声记录](mission-creek-gulls-waves.json)。
