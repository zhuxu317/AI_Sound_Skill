[English](../README.md) · **简体中文** · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="AI Sound Skill">
</p>

<p align="center"><strong>让 Codex 为游戏和短剧选音效、对准动作，混出一版给你听。</strong></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN">▶ 24 秒听对比</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=zh-CN">五项挑战</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=zh-CN">月下拼刀</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html">浏览音效库</a></p>

[![24 秒听对比 · 五项挑战 / 月下拼刀](../examples/sports-duel.jpg)](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN)

每个动作放两遍，先听 2 秒合成声（A），再听 2 秒 Skill 实录（B）。两版已匹配响度。　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

| 想听什么 | 点开就能玩 |
| :--- | :--- |
| 篮球砸地的闷响，接着是球鞋急停的摩擦声 | [五项挑战](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=zh-CN) · 在亮区出手，按 **R** 换轨重听同一球 |
| 刀刃相撞时的脆响，和格挡后渐弱的金属余音 | [月下拼刀](https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=zh-CN) · 按 **空格** 格挡，按 **J** 反击 |

也可以直接听 [网球](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN&scene=tennis) · [足球](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN&scene=football) · [乒乓球](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN&scene=ping) · [高尔夫](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN&scene=golf)。两款游戏都支持十种语言，按 **1 / 2** 切换音效。

## 给自己的项目配音效

在 Codex 中打开游戏项目，或附上一段短剧。选下面一段提示词，点代码框右上角复制。

### 游戏 · 保留玩法，换一套声音

```text
请用 $game-sfx-engineer 为这个游戏重新配音效。
如果还没安装，请先阅读这个仓库的 game-sfx-engineer/SKILL.md 并按说明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill

找出玩家最常触发的动作，按材质、力度和距离选择 CC0 录音。
让声音在碰撞发生时响起。连续动作要有变化，避免反复播放同一条录音。
保留玩法、音量和静音设置。让我能在游戏里切换原声和新版，比较同一段操作。
```

### 短剧 · 让脚步和道具声跟上画面

```text
请用 $game-sfx-engineer 给附上的短剧片段配音效。
如果还没安装，请先阅读这个仓库的 game-sfx-engineer/SKILL.md 并按说明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill

按画面给脚步、开门、物品落地等动作配上 CC0 录音，补上贴合场景的环境声。
有对白时压低音效，保留原片，另存一份预览视频并单独导出音效轨。
如果无法渲染视频，请给我带时间码的音效清单和对应的 WAV 文件。
```

## 选一个版本，装进 Codex

| 下载 | 适合什么项目 | 包内音效 |
| :--- | :--- | ---: |
| [精简版 · 8.5 MiB](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) | 先试一个小游戏，给按键、脚步和碰撞配音 | 317 条 |
| [完整版 · 216 MiB](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip) | 包含精简版，另有体育、街景、自然环境和更多拟音 | 1,601 条 |

解压后，将 `game-sfx-engineer` 文件夹放入 `~/.codex/skills/`。如果 Codex 无法访问 GitHub，也可以把解压后的文件夹放到项目里，让它读取其中的 `SKILL.md`。

**代码采用 MIT 许可，以上两版的音效均为 CC0。** [查阅逐条出处](../catalog.csv) · [查看 74 条体育录音与剪辑说明](../packs/sports/README.md)

<details>
<summary>另有非商用对比包，下载前请看许可</summary>

[下载三档音效实验室 · v1.0.0](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) 可比较原版、Skill 版和非商用增强版。增强录音需要署名，仅限非商用，未包含在上面的两个安装包里。[查看许可与署名要求](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

</details>

---

[安装和技术指南](../GUIDE.md)　·　[音频出处](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[代码许可 · MIT](../LICENSE)
