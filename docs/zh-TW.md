[English](../README.md) · [简体中文](zh-CN.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="AI Sound Skill">
</p>

<p align="center"><strong>讓 Codex 為遊戲和短劇挑選音效、對準動作，混出一版給你聽。</strong></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-TW">▶ 24 秒聽差異</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=zh-TW">五項挑戰</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=zh-TW">月下交鋒</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html">瀏覽音效庫</a></p>

[![24 秒聽差異 · 五項挑戰 / 月下交鋒](../examples/sports-duel.jpg)](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-TW)

每個動作播兩次，先聽 2 秒合成音（A），再聽 2 秒 Skill 實錄（B）。兩版已對齊響度。　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

## 複製一段提示詞就能試

在 Codex 開啟專案。製作短劇時請附上影片，再貼上對應的提示詞。AI 會替你選音。

### 遊戲音效

```text
請用 $game-sfx-engineer 改善這款遊戲的音效。
若尚未安裝，請先閱讀下方儲存庫的 game-sfx-engineer/SKILL.md 並依說明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill
根據動作及接觸材質自動選音，連續動作交替使用不同錄音。
讓音效對準實際接觸的瞬間，保留玩法、音量與靜音設定。
用同一段遊戲畫面製作修改前後的試聽版，讓兩版響度相近。
```

### 短劇音效

```text
請用 $game-sfx-engineer 為我附上的短劇片段製作音效。
若尚未安裝，請先閱讀下方儲存庫的 game-sfx-engineer/SKILL.md 並依說明使用素材。
https://github.com/zhuxu317/AI_Sound_Skill
讓腳步、道具聲與環境聲配合畫面，別讓音效蓋過對白。
保留原片，另存預覽影片，並單獨匯出音效軌。
若無法輸出影片，請提供附時間碼的音效清單及對應的 WAV 檔。
```

若 AI 無法存取儲存庫，請下載並解壓縮專案，再將資料夾加入工作區。

## 下載與安裝

[精簡版 · 317 個](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完整版 · 1,601 個](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)

## 音效來源與商用範圍

精簡版與完整版的音效均採用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，可商用，無須署名。下表依完整版的音效檔案計數，包含不同錄次及剪輯。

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

[依作者查看 266 個來源頁面](../CREDITS.md) · [依檔名查詢來源與授權](../catalog.csv)

### 含非商用錄音的獨立下載

以下三個套件含有 [CC BY-NC 3.0 / 4.0](../AUDIO.md#noncommercial) 錄音。分享這些錄音或含有這些錄音的混音時，須署名、附原作與授權連結並標示改動。**商用須另獲授權，僅署名仍無法商用。**

[Game-Lab-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[逐項授權與署名範例](../AUDIO.md#noncommercial)

---

[安裝與技術指南（簡體中文）](../GUIDE.md)　·　[示範影片音效來源](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[程式碼授權 · MIT](../LICENSE)
