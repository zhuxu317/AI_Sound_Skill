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

[基本版 · 317点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完全版 · 1,601点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)  ·  コード MIT · 効果音 CC0

[ゲーム音の比較 · 非商用限定](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [CC BY-NC](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

---

[導入・技術ガイド（中国語）](../GUIDE.md)　·　[音源クレジット](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[コードのライセンス · MIT](../LICENSE)
