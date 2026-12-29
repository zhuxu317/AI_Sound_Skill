**English** · [简体中文](docs/zh-CN.md) · [繁體中文](docs/zh-TW.md) · [日本語](docs/ja.md) · [한국어](docs/ko.md) · [Deutsch](docs/de.md) · [Français](docs/fr.md) · [Español](docs/es.md) · [Português](docs/pt-BR.md) · [Italiano](docs/it.md)

# AI Sound Skill

**Sound effects for games and short films. Let your AI agent pick the sounds, sync them to the action and mix a preview.**

**[▶ Play the sports demo](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html)** · [Browse sounds](https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html) · [v1.0.0](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0)

[Core · 317](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [Full · 1,601](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)  ·  MIT code · CC0 sound library

[![Air battle · Racing · Sword duel · Poker](examples/showreel.jpg)](examples/showreel.mp4?raw=true)

**[▶ Watch or download the 24-second demo](examples/showreel.mp4?raw=true)**　·　[Sound-only demo ↗](examples/compare.wav?raw=true)

Air battle · Racing · Sword duel · Poker

In each scene, hear **A · simple synth** for 3 seconds, then **B · Skill mix** over the same action. Loudness is matched.

[Download the five-sport game](examples/sports.html?raw=true) and open it offline. Press **T** to switch between regular and power shots. Time a shot, then press **R** to hear the same play with the other sound mix. [Browse the 74 sports sounds](packs/sports/README.md).

[Game Lab · noncommercial only](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [CC BY-NC](https://github.com/zhuxu317/AI_Sound_Skill/releases/tag/v1.0.0#noncommercial)

## Try it in your project

Open your project in Codex, attach a clip if you have one, and paste one prompt. The agent picks the sounds for you.

### Game

```text
Use $game-sfx-engineer to improve the sound in this game.
If needed, use game-sfx-engineer/SKILL.md from this repository.
https://github.com/zhuxu317/AI_Sound_Skill
Choose samples to match each action and surface. Vary repeated sounds.
Sync them with contact, preserve the mute control and leave gameplay intact.
Give me a playable before/after comparison of the same scene at similar loudness.
```

### Short film

```text
Use $game-sfx-engineer to add sound effects to the attached scene.
If needed, use game-sfx-engineer/SKILL.md from this repository.
https://github.com/zhuxu317/AI_Sound_Skill
Match footsteps, props and ambience to the picture. Keep dialogue clear.
Leave the original intact. Export a preview and a separate effects track.
If you cannot render the clip, give me a timed cue sheet and the matching WAV files.
```

If the agent cannot access the repository, download it, unzip it and open the folder in your workspace.

---

[Setup and technical guide (中文)](GUIDE.md)　·　[Audio credits](examples/showreel-credits.md)　·　[CC0](game-sfx-engineer/AUDIO.md)　·　[Code license · MIT](LICENSE)
