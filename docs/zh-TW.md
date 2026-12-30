[English](../README.md) · [简体中文](zh-CN.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="Game SFX Skill">
</p>

<p align="center">
  <strong>用 Claude Code 和 Codex 為遊戲加入逼真的音效</strong><br>
  1,601 個 CC0 音效 · 4 款遊戲可試玩 · 無需 API 金鑰
</p>

## 線上示範

<p align="center"><em>AI 做的遊戲畫面很棒，聲音也該一樣出色。</em></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=zh-TW">▶ 32 秒音效比較</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=zh-TW">五項挑戰</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=zh-TW">月下交鋒</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=zh-TW">UNDERRUN</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=zh-TW">紙牌 21 點</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW">音效庫試聽</a></p>

[![32 秒音效比較 · 五項挑戰 / 月下交鋒 / UNDERRUN / 紙牌 21 點](../examples/four-games.jpg)](https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=zh-TW)

8 個場景，每段先聽 2 秒原版或合成音，再聽 2 秒 Skill。兩版響度已對齊。　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

<table>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=zh-TW"><img src="../examples/preview/sports.webp" width="450" alt="五項挑戰"><br><strong>▶ 五項挑戰</strong></a><br>在亮區出手，按 R 換音軌重播。</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=zh-TW"><img src="../examples/preview/duel.webp" width="450" alt="月下交鋒"><br><strong>▶ 月下交鋒</strong></a><br>空白鍵格擋，J 反擊。</td>
</tr>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=zh-TW"><img src="../examples/preview/underrun.webp" width="450" alt="UNDERRUN · 像素槍戰"><br><strong>▶ UNDERRUN · 像素槍戰</strong></a><br>按住滑鼠連發，Q / E 換槍。</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=zh-TW"><img src="../examples/preview/cards.webp" width="450" alt="紙牌 21 點"><br><strong>▶ 紙牌 21 點</strong></a><br>H 要牌，S 停牌。聽翻牌和籌碼落桌。</td>
</tr>
</table>

## 音效庫試聽

<table>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=burst"><img src="../examples/preview/burst.svg" alt="槍聲短連發" width="100%"><br><strong>槍聲短連發</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=sword"><img src="../examples/preview/sword.svg" alt="刀劍碰撞" width="100%"><br><strong>刀劍碰撞</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=engine"><img src="../examples/preview/engine.svg" alt="引擎 · 2,000 轉" width="100%"><br><strong>引擎 · 2,000 轉</strong></a></td>
</tr>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=ball"><img src="../examples/preview/ball.svg" alt="大力運球" width="100%"><br><strong>大力運球</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=steps"><img src="../examples/preview/steps.svg" alt="碎石腳步" width="100%"><br><strong>碎石腳步</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&amp;clip=cat"><img src="../examples/preview/cat.svg" alt="貓叫" width="100%"><br><strong>貓叫</strong></a></td>
</tr>
</table>

[▶ 連聽六段](https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=zh-TW&play=all) · [完整音效庫](https://zhuxu317.github.io/game-sfx-skill/examples/packs.html)

## 如何使用

開啟遊戲專案或附上短劇影片，貼上對應的 Prompt。使用 Claude Code 時，將開頭的 `$` 改為 `/`。

### 遊戲 Prompt

```text
$game-sfx-engineer 改善遊戲音效，只用 CC0 素材。
依材質、力度和距離選音。音效要與動作同步，重複動作時換用不同錄音。
保留玩法、音量和靜音設定，讓我能在遊戲中切換原聲和新版。

若尚未安裝，請依這份說明操作。
https://github.com/zhuxu317/game-sfx-skill/blob/main/game-sfx-engineer/SKILL.md
```

### 短劇 Prompt

```text
$game-sfx-engineer 為這段短劇加上 CC0 音效。
讓腳步聲和道具聲對準動作，補上環境音，有對白時降低音效音量。
保留原片，另存預覽影片和音效軌。
若無法輸出影片，請提供含時間碼的音效清單和 WAV 檔。

若尚未安裝，請依這份說明操作。
https://github.com/zhuxu317/game-sfx-skill/blob/main/game-sfx-engineer/SKILL.md
```

## 安裝範例

| 下載 | 內容 | 音效數量 |
| --- | --- | ---: |
| [精簡版 · 8.5 MiB](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer.zip) | 按鍵、腳步、碰撞等常用音效 | 317 |
| [完整版 · 216 MiB](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer-full.zip) | 精簡版全部音效，另含運動、街景、自然與擬音 | 1,601 |

擇一解壓縮，將 `game-sfx-engineer` 資料夾放入對應目錄。

**Codex**  `~/.codex/skills/`　·　**[Claude Code](https://code.claude.com/docs/en/skills)**  `~/.claude/skills/`

## 音效來源

兩個版本均採用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，**可商用，無須署名**。下表統計完整版的音效檔案，包含不同錄次及剪輯。

| 來源與作者 | 收錄範例 | 數量 |
| :--- | :--- | ---: |
| [OpenGameArt](../CREDITS.md#opengameart) | 槍聲、刀劍碰撞、魔法與動作擬音 | 753 |
| [Nox Sound Design](../CREDITS.md#nox-sound-design) | 不同地面的腳步聲、汽車與貨車 | 318 |
| [Kenney](../CREDITS.md#kenney) | 介面回饋、碰撞、發牌與骰子 | 238 |
| [BigSoundBank](../CREDITS.md#bigsoundbank) | 球鞋急停、門窗、家電與動物叫聲 | 163 |
| [Freesound](../CREDITS.md#freesound) | 運球、揮拍、雨聲與城市環境音 | 98 |
| [Meta Creative Audio · Meta Piano](../CREDITS.md#meta-piano) | 5 個鋼琴單音，每個音有 4 種力度 | 20 |
| [Wikimedia Commons](../CREDITS.md#wikimedia-commons) | 列車、溪流、風聲與鳥鳴 | 10 |
| [Sensing the Forest · Zenodo](../CREDITS.md#sensing-the-forest) | 英國薩里郡松林清晨的鳥鳴 | 1 |

[作者與原作（266 個來源頁面）](../CREDITS.md) · [逐筆清單](../catalog.csv)

### 非商用擴充包

以下套件含 [CC BY-NC 3.0 / 4.0](../AUDIO.md#noncommercial) 錄音。**這些錄音及其混音僅限非商用。** 分享時須署名、附上原作與授權連結，並註明改動。

[Game-Lab-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[逐項授權與署名範例](../AUDIO.md#noncommercial)

---

[技術指南（簡中）](../GUIDE.md)　·　[示範音效](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[程式碼授權 · MIT](../LICENSE)
