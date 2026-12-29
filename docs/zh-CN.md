[English](../README.md) · **简体中文** · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

# AI Sound Skill

**把游戏或短剧交给 AI。它会挑选音效、对齐动作，再混出一版给你试听。**

**[▶ 在线玩体育五合一](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html)** · [试听音效](https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html) · [v1.0.0](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0)

[精简版 · 317 条](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完整版 · 1,601 条](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)  ·  代码 MIT · 音效库 CC0

[![空港枪战 · 海岸赛车 · 月下拼刀 · 赌场牌局](../examples/showreel.jpg)](../examples/showreel.mp4?raw=true)

**[▶ 打开或下载 24 秒对比视频](../examples/showreel.mp4?raw=true)**　·　[只听音频 ↗](../examples/compare.wav?raw=true)

空港枪战 · 海岸赛车 · 月下拼刀 · 赌场牌局

每个场景先听 3 秒 **A · 基础合成**，再用同一段画面听 3 秒 **B · Skill 混音**。两版已匹配响度。

[下载体育五合一](../examples/sports.html?raw=true)，保存后用浏览器打开。点「连听四项」比较普通和强击，按 **T** 切换力度。看准亮区出手，按 **R** 用另一条音轨重听同一球。[查看 74 条体育音效](../packs/sports/README.md)。

[三档音效实验室 · 仅限非商用](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [CC BY-NC](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

## 复制一段提示词就能试

在 Codex 里打开项目。做短剧时附上视频，再复制下面对应的提示词。选音和混音交给 AI。

### 给游戏配音效

```text
请用 $game-sfx-engineer 改进这个游戏的音效。
若未安装，请先阅读以下仓库的 game-sfx-engineer/SKILL.md 并按其中说明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill
根据动作和接触材质自动选音，连续动作交替使用不同录音。
让声音对准实际接触的瞬间，保留玩法、音量和静音设置。
用同一段游戏画面做一份修改前后的试听，尽量匹配两版响度。
```

### 给短剧配音效

```text
请用 $game-sfx-engineer 为我附上的短剧片段配音效。
若未安装，请先阅读以下仓库的 game-sfx-engineer/SKILL.md 并按其中说明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill
按画面安排脚步、道具声和环境声。对白出现时，把音效压低。
保留原片，另存预览视频，并单独导出音效轨。
如果无法渲染视频，请提供标好时间码的音效清单和对应的 WAV 文件。
```

如果 AI 无法访问仓库，下载并解压项目，把文件夹加入当前工作区即可。

---

[安装和技术指南](../GUIDE.md)　·　[音频出处](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[代码许可 · MIT](../LICENSE)
