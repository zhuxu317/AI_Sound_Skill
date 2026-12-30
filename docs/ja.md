[English](../README.md) · [简体中文](zh-CN.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="Game SFX Skill">
</p>

<p align="center">
  <strong>Claude Code と Codex でゲームにリアルな効果音を</strong><br>
  CC0 効果音 1,601 点 · 遊べるデモ 4 本 · API キー不要
</p>

## オンラインデモ

<p align="center"><em>AI で作ったゲームに、映像に負けない音を。</em></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=ja">▶ 32 秒で聴き比べ</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=ja">スポーツ5種</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=ja">月夜の決闘</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=ja">UNDERRUN</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=ja">ベルベット 21</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja">効果音の試聴</a></p>

[![32 秒で聴き比べ · スポーツ5種 / 月夜の決闘 / UNDERRUN / ベルベット 21](../examples/four-games.jpg)](https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=ja)

全 8 シーン。原音または合成音と Skill の音を、同じラウドネスで 2 秒ずつ再生します。　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

<table>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=ja"><img src="../examples/preview/sports.webp" width="450" alt="スポーツ5種"><br><strong>▶ スポーツ5種</strong></a><br>光る範囲でタップ。R で音を替えて再生。</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=ja"><img src="../examples/preview/duel.webp" width="450" alt="月夜の決闘"><br><strong>▶ 月夜の決闘</strong></a><br>スペースで防御、J で反撃。</td>
</tr>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=ja"><img src="../examples/preview/underrun.webp" width="450" alt="UNDERRUN"><br><strong>▶ UNDERRUN</strong></a><br>長押しで連射。Q / E で武器を変更。</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=ja"><img src="../examples/preview/cards.webp" width="450" alt="ベルベット 21"><br><strong>▶ ベルベット 21</strong></a><br>H で引き、S でストップ。カードとチップの音を聴こう。</td>
</tr>
</table>

## 効果音の試聴

<table>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=burst"><img src="../examples/preview/burst.svg" alt="銃の連射" width="100%"><br><strong>銃の連射</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=sword"><img src="../examples/preview/sword.svg" alt="剣の衝突" width="100%"><br><strong>剣の衝突</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=engine"><img src="../examples/preview/engine.svg" alt="エンジン · 2,000 回転" width="100%"><br><strong>エンジン · 2,000 回転</strong></a></td>
</tr>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=ball"><img src="../examples/preview/ball.svg" alt="強いドリブル" width="100%"><br><strong>強いドリブル</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=steps"><img src="../examples/preview/steps.svg" alt="砂利の足音" width="100%"><br><strong>砂利の足音</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&amp;clip=cat"><img src="../examples/preview/cat.svg" alt="猫の鳴き声" width="100%"><br><strong>猫の鳴き声</strong></a></td>
</tr>
</table>

[▶ 6 音を連続再生](https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ja&play=all) · [全効果音](https://zhuxu317.github.io/game-sfx-skill/examples/packs.html)

## プロンプトをコピーして試す

Codex では以下のプロンプトを貼り付けます。Claude Code では先頭の `$` を `/` に変えてください。

### ゲーム

```text
$game-sfx-engineer このゲームの効果音を改善してください。
未導入なら、次のリポジトリの game-sfx-engineer/SKILL.md を読んで使ってください。
https://github.com/zhuxu317/game-sfx-skill
動作や接触する素材に合わせて音を選び、同じ動作でも録音を変えてください。
接触の瞬間に音を合わせ、ゲームの挙動や音量、ミュート設定は維持してください。
同じ場面の変更前と変更後を、同じくらいの音量で試聴できるようにしてください。
```

### 短編ドラマ

```text
$game-sfx-engineer 添付した短編ドラマに効果音を付けてください。
未導入なら、次のリポジトリの game-sfx-engineer/SKILL.md を読んで使ってください。
https://github.com/zhuxu317/game-sfx-skill
映像に合わせて足音や小道具の音、環境音を配置し、せりふを聞き取りやすくしてください。
元の映像を残し、確認用の動画と効果音だけのトラックを別々に書き出してください。
動画を出力できない場合は、タイムコード付きの一覧と各効果音の WAV ファイルをください。
```

AI からリポジトリにアクセスできない場合は、ダウンロードして展開し、フォルダーをワークスペースに追加してください。

## ダウンロード

[基本版 · 317点](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [完全版 · 1,601点](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)

解凍後、`game-sfx-engineer` フォルダーを次の場所に置きます。

**Codex**  `~/.codex/skills/`　·　**[Claude Code](https://code.claude.com/docs/en/skills)**  `~/.claude/skills/`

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

[Game-Lab-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[音源別の条件と表記例](../AUDIO.md#noncommercial)

---

[導入・技術ガイド（中国語）](../GUIDE.md)　·　[デモの出典](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[コードのライセンス · MIT](../LICENSE)
