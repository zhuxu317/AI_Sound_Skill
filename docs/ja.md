[English](../README.md) · [简体中文](zh-CN.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

# AI Sound Skill

**ゲームや短編ドラマの場面に合わせて、AI が効果音を選び、動きに合わせてミックスします。**

**[▶ スポーツゲームを遊ぶ](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html)** · [効果音を試聴](https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html) · [v1.0.0](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0)

[基本版 · 317点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完全版 · 1,601点](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)  ·  コード MIT · 効果音 CC0

[![空中戦 · カーレース · 剣戟 · ポーカー](../examples/showreel.jpg)](../examples/showreel.mp4?raw=true)

**[▶ 24 秒の比較動画を開く・ダウンロード](../examples/showreel.mp4?raw=true)**　·　[音声のみのデモ ↗](../examples/compare.wav?raw=true)

空中戦 · カーレース · 剣戟 · ポーカー

各場面で **A · シンプルな合成音** を 3 秒、続いて同じ映像で **B · Skill のミックス** を 3 秒再生します。音量感はそろえてあります。

[ゲーム音の比較 · 非商用限定](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [CC BY-NC](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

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

---

[導入・技術ガイド（中国語）](../GUIDE.md)　·　[音源クレジット](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[コードのライセンス · MIT](../LICENSE)
