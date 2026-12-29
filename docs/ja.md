[English](../README.md) · [简体中文](zh-CN.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="AI Sound Skill">
</p>

<p align="center"><strong>ゲームや短編映像に合わせて、Codex が効果音を選び、動きに合わせてミックスします。</strong></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=ja">▶ 24 秒で聴き比べ</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=ja">スポーツ5種</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=ja">月夜の決闘</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html">効果音を探す</a></p>

[![24 秒で聴き比べ · スポーツ5種 / 月夜の決闘](../examples/sports-duel.jpg)](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=ja)

同じ動きで合成音（A）と Skill のミックス（B）を 2 秒ずつ再生します。ラウドネス調整済みです。　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

## プロンプトをコピーして試す

Codex でプロジェクトを開き、以下のどちらかを貼り付けます。短編ドラマの場合は動画を添付してください。音選びは AI に任せられます。

### ゲーム

```text
$game-sfx-engineer を使って、このゲームの効果音を改善してください。
未導入なら、次のリポジトリの game-sfx-engineer/SKILL.md を読んで使ってください。
https://github.com/zhuxu317/AI_Sound_Skill
動作や接触する素材に合わせて音を選び、同じ動作でも録音を変えてください。
接触の瞬間に音を合わせ、ゲームの挙動や音量、ミュート設定は維持してください。
同じ場面の変更前と変更後を、同じくらいの音量で試聴できるようにしてください。
```

### 短編ドラマ

```text
$game-sfx-engineer を使って、添付した短編ドラマに効果音を付けてください。
未導入なら、次のリポジトリの game-sfx-engineer/SKILL.md を読んで使ってください。
https://github.com/zhuxu317/AI_Sound_Skill
映像に合わせて足音や小道具の音、環境音を配置し、せりふを聞き取りやすくしてください。
元の映像を残し、確認用の動画と効果音だけのトラックを別々に書き出してください。
動画を出力できない場合は、タイムコード付きの一覧と各効果音の WAV ファイルをください。
```

AI からリポジトリにアクセスできない場合は、ダウンロードして展開し、フォルダーをワークスペースに追加してください。

## ダウンロード

[基本版 · 317点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完全版 · 1,601点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)

## 効果音の出典と商用利用

基本版と完全版の音源は [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) で、クレジット表記なしで商用利用できます。表は別テイクや編集版を含む完全版のファイル数です。

| 出典と制作者 | 収録例 | 点数 |
| :--- | :--- | ---: |
| [OpenGameArt](../CREDITS.md#opengameart) | 銃声、剣の衝突、魔法、動作音 | 753 |
| [Nox Sound Design](../CREDITS.md#nox-sound-design) | 地面別の足音、乗用車、トラック | 318 |
| [Kenney](../CREDITS.md#kenney) | 操作音、衝撃音、カード、サイコロ | 238 |
| [BigSoundBank](../CREDITS.md#bigsoundbank) | 靴の摩擦音、ドア、家電、動物の声 | 163 |
| [Freesound](../CREDITS.md#freesound) | ドリブル、ラケットの打音、雨、街の環境音 | 98 |
| [Meta Creative Audio · Meta Piano](../CREDITS.md#meta-piano) | ピアノの単音 5 音を各 4 段階の強さで収録 | 20 |
| [Wikimedia Commons](../CREDITS.md#wikimedia-commons) | 列車、せせらぎ、風、鳥の声 | 10 |
| [Sensing the Forest · Zenodo](../CREDITS.md#sensing-the-forest) | 英国サリー州の松林の夜明けの鳥の声 | 1 |

[制作者別の出典 266 件](../CREDITS.md) · [ファイル別の出典とライセンス](../catalog.csv)

### 非商用音源を含む別配布パック

以下の 3 パックには [CC BY-NC 3.0 / 4.0](../AUDIO.md#noncommercial) 音源が含まれます。対象の録音やそのミックスを公開する際は、作者、出典とライセンスのリンク、変更点を明記してください。**商用利用には表記に加えて別途許諾が必要です。**

[Game-Lab-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[音源別の条件と表記例](../AUDIO.md#noncommercial)

---

[導入・技術ガイド（中国語）](../GUIDE.md)　·　[デモの出典](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[コードのライセンス · MIT](../LICENSE)
