# 高质量游戏音源与视频取声初稿

**2026 年 12 月 15 日 · 首轮核查**

优先找能明确追溯到录音者的独立音效。**开放视频也可以是声源**，关键是确认获得文件的方式、视频中这段声音的权利，以及把声音单独交给下游用户的许可。我们的素材库允许逐条下载 WAV，所以需要核对独立再分发权。下面的结论限于所列文件和查证日的公开条款。

## 试听与本地实验

| 试听 | 实际做了什么 | 许可与交付范围 |
| --- | --- | --- |
| [五个场景 · 30 秒](../examples/tour.wav) | 五种路面、旧屋、奇幻、太空舱、桌游，每 6 秒换场。用游戏播放器离线渲染 | 来自[默认素材库](../examples/library.html)，87 类、317 条去重的 CC0 采样 |
| 铁匠铺 · 本地 10 秒 | 先比较铁砧、钢材与热锻，随后是链条、气压释放和电机停转 | [作者授权](https://oree.storijapan.net/praxis/sound-of-work/)和 [COOL 1.0](https://oree.storijapan.net/cool/)，已在本地测试 7 类、21 条。仅提供[处理脚本](../tools/prepare_workshop.py)，仓库和安装包均不含该组录音 |
| [鸥鸣和拍岸 · 4 秒](video-demo/mission-creek-gulls-waves.wav) | 从第 12 至 16 秒提取。原作者描述了音轨中的两种声音 | [Mission Creek 原片](https://commons.wikimedia.org/w/index.php?title=File:After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm&oldid=948987582)，Extemporalist 自制，文件标为 CC0 |
| [林间风声 · 4 秒](video-demo/darke-lake-wind.wav) | 从第 20 至 24 秒提取。保留左右声道，避开后段低频突起 | [Darke Lake 原片](https://commons.wikimedia.org/w/index.php?title=File:Overlooking_Driftwood_on_a_Late_Winter_Evening_at_Darke_Lake,_in_BC_Canada.webm&oldid=748272452)，同作者自制，文件标为 CC0 |
| [Albany 鸟鸣 · 16 秒](video-demo/albany_birdsong.wav) | 从第 1.5 至 17.5 秒提取，保留左右声道 | [作者与自制声明](https://commons.wikimedia.org/w/index.php?title=File:Birdsong_at_the_Australian_Wildlife_Park%2C_Albany.webm&oldid=1297597562) · CC0 |

后三段是立体声取样实验，单列在 [video-demo](video-demo/README.md)，不计入 317 条核心音效。三段均来自有损 Opus 音轨，转为 WAV 便于编辑，无法恢复压缩前的细节。未制作无缝循环，建议游戏长环境底声另选无明显重复事件的长录音。

## 哪条路线更合适

1. **金属碰撞、机械与车辆**。先找单独录制的动作。此次从 [Ore.e Refineries](https://oree.storijapan.net/praxis/sound-of-work/) 取得的 21 条原始 WAV 均经文件头核验为 96 kHz、24 位，有单声道和双通道。实际游戏版统一转为 48 kHz、16 位单声道。下一批优先评估 [Nox Sound 车内外录音](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound)和 [LukaCafuka 灯泡碎裂](https://freesound.org/people/LukaCafuka/sounds/753899/)。这两项目前只核对了发布页。
2. **天气、自然与空间**。自摄视频适合保留自然环境中的多种声音。需要独立雷声、无缝风声或长时间变化时，优先选可直接获得的原生 WAV。详见[六组专业实录候选](field-recordings.md)和[四部视频的取样时间与风险](video-cc0.md)。
3. **开放电影和游戏工程**。优先从[项目分轨目录](https://studio.blender.org/remixing/)寻找来源线索，再回到录音者页面核对。比如《Glass Half》的音效工程目录中有两组文件名与原作者的[窗户撞击](https://freesound.org/people/BristolStories/sounds/46136/)和[酒杯碎裂](https://freesound.org/people/BristolStories/sounds/65902/)相符，原录音均标为 CC BY-NC。文件名匹配只提示风险，不能证明实际文件相同或片方没有另获许可。两组均未收入库。详见[四部开放电影核查](open-films.md)。
4. **限定成品使用的商业音效包**。即使能用于收费游戏，也未必能将声音以 WAV、脚本内嵌音频或允许导出的浏览器形式提供给别人复用。[Sonniss GDC](https://sonniss.com/gdc-bundle-license/) 现行条款明确限制单独分发，剪辑、叠加或注明作者不能自动解除限制。详见[九种授权情形对照](usage-limits.md)。

## 入库前的判断

| 许可或证据 | 如何处理 |
| --- | --- |
| [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | 确认声明人有相应权利，保留作品链接、作者、取得版本、剪辑记录。无需强制署名，项目仍主动记录出处。 |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 可在许可范围内改编、商用、分享。随素材提供所要求的署名、原作与许可链接、改动说明和适用的原有通知。在游戏中也落实署名。与 CC0 分开交付。 |
| [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)、[NC](https://creativecommons.org/licenses/by-nc/4.0/)、[ND](https://creativecommons.org/licenses/by-nd/4.0/) | 分别评估改编成果的相同方式共享、商业用途限制及改编后的分发限制。首版没有把这些文件加入通用库。 |
| 作者另发的许可 | 留存对应的作者声明、适用对象、允许用途和例外。按该许可单独成包。公共领域标记和 CC0 是不同的声明，避免互换。[Public Domain Mark 说明](https://creativecommons.org/publicdomain/mark/1.0/) |
| 只有下载按钮、未说明音轨来源或存在其他权利人 | 仅列线索。另查第三方采样、配乐、对白、表演、隐私和平台获取条款。无法厘清时，保留链接并换用其他素材。[Creative Commons 使用者指引](https://creativecommons.org/faq/) |

[本地视频取声脚本](../game-sfx-engineer/scripts/video_clip.py)可记录作者、许可、证据说明、时间码、处理参数和原文件及输出哈希。它只处理本地文件，无法替使用者核实权利。[用法和复现步骤](../game-sfx-engineer/references/sources.md)
