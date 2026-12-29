# AI Sound Skill · 24 秒游戏对比 / Game demo credits

[中文分段试听](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=zh-CN) · [Interactive player](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=en) · [MP4](showreel.mp4?raw=true) · [WAV](showreel.wav?raw=true)

每组画面重复两次，A 是为这次演示编写的简单合成音，B 是 Skill 用 CC0 录音混出的游戏音效。可以直接选场景，按 **1 / 2** 在同一动作位置换轨。表中最后一列是成片里两段声音的综合响度差。

The same two seconds of play appear twice. **A** is a simple synthesizer built for this demo. It illustrates one possible implementation. **B** uses the games’ sample mixers. Loudness was matched within each pair, then measured on the decoded AAC track in the MP4.

| Scene | A · Synth | B · Skill | Δ LU |
| --- | ---: | ---: | ---: |
| [篮球 · Basketball](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=basketball) | 00:00 | 00:02 | 0.06 |
| [网球 · Tennis](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=tennis) | 00:04 | 00:06 | 0.04 |
| [足球 · Football](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=football) | 00:08 | 00:10 | 0.07 |
| [乒乓球 · Table tennis](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=ping) | 00:12 | 00:14 | 0.07 |
| [高尔夫 · Golf](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=golf) | 00:16 | 00:18 | 0.03 |
| [月下拼刀 · Moon Duel](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?scene=duel) | 00:20 | 00:22 | 0.04 |

## Recordings

- **Five sports** uses the [sports selection](../packs/sports/selection.json). It lists the recordist, source page and license of each recording from BigSoundBank and Freesound. The [edit log](../packs/sports/edits.json) and [sports guide](../packs/sports/README.md) document the cuts and processing.
- **Moon Duel** uses [Vehicle / Jan Schupke](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx) for the swing and metal, [Kenney](https://kenney.nl/assets/impact-sounds) for the heavy impact and [Ogrebane](https://opengameart.org/content/wood-and-metal-sound-effects-volume-2) for the ring. The playable game also uses [rubberduck](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) for a missed block. See the [core](../game-sfx-engineer/assets/core/pack.json), [expansion](../game-sfx-engineer/assets/expansion/pack.json) and [foley](../packs/foley/pack.json) manifests.

The recordings are marked [CC0](../game-sfx-engineer/AUDIO.md). The [render script](../tools/demo.cjs) draws scripted plays with the [sports](sports-src/court.js) and [duel](duel-src/art.js) game renderers. It also generates the cover from four frames of those games. [Rebuild instructions](../GUIDE.md#复现与检查)

## More playable demos

These games have their own interactive A/B controls. They are separate from the 24-second reel.

- [**UNDERRUN**](https://zhuxu317.github.io/AI_Sound_Skill/examples/underrun.html) by [Dominic Szablewski](https://github.com/phoboslab/underrun). A plays the game's original synthesized effects. B changes shots, impacts, explosions and damage. It uses [The Free Firearm Sound Library](https://opengameart.org/node/21826) by Ben Jaszczak, Brian Nelson, Kevin Heras and Matthew Nanney, [Kenney](https://kenney.nl/assets/sci-fi-sounds), [rubberduck’s impacts](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) and [mechanical sounds](https://opengameart.org/content/60-cc0-sci-fi-sfx), and [Ogrebane](https://opengameart.org/content/wood-and-metal-sound-effects-volume-2). The automatic weapon uses a [recorded loop and release](../packs/field/loop.json). AK-47 is a layered game sound. The recorded firearm model is unconfirmed. [Game and synthesizer licenses](underrun-src/LICENSE.md) · [Mixer](underrun-src/mixer.js)
- [**Velvet 21**](https://zhuxu317.github.io/AI_Sound_Skill/examples/cards.html) uses a simple synth for A and [Kenney’s Casino Audio](https://kenney.nl/assets/casino-audio) for B. Listen for the cards sliding and landing, the dealer's flip and the chips moving. [Mixer](arcade-src/sound.js)

**像素枪战**沿用 UNDERRUN 的原版合成音效，按 2 换成 Skill。连发枪采用连续录音，松开时衔接尾音。AK-47 是分层拟音，录音未核实具体枪型。**纸牌 21 点**的发牌、翻牌和筹码声来自 Kenney。两款游戏的 Skill 采样均为 CC0。
