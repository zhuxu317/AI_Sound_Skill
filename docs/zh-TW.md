[English](../README.md) · [简体中文](zh-CN.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

# AI Sound Skill

**把遊戲或短劇交給 AI，讓它挑選音效、對準動作，再混出一版給你試聽。**

**[▶ 線上玩運動五合一](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html)** · [試聽音效](https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html) · [v1.0.0](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0)

[精簡版 · 317 個](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完整版 · 1,601 個](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)  ·  程式碼 MIT · 音效庫 CC0

[![空港槍戰 · 海岸賽車 · 月下交鋒 · 賭場牌局](../examples/showreel.jpg)](../examples/showreel.mp4?raw=true)

**[▶ 開啟或下載 24 秒示範影片](../examples/showreel.mp4?raw=true)**　·　[純音訊示範 ↗](../examples/compare.wav?raw=true)

空港槍戰 · 海岸賽車 · 月下交鋒 · 賭場牌局

每個場景先聽 3 秒 **A · 基礎合成**，再用相同畫面聽 3 秒 **B · Skill 混音**。兩版已調到相近的響度。

[三種音效比較 · 僅限非商用](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [CC BY-NC](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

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

---

[安裝與技術指南（簡體中文）](../GUIDE.md)　·　[音效來源](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[程式碼授權 · MIT](../LICENSE)
