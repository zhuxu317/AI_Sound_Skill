**English** · [简体中文](docs/zh-CN.md) · [繁體中文](docs/zh-TW.md) · [日本語](docs/ja.md) · [한국어](docs/ko.md) · [Deutsch](docs/de.md) · [Français](docs/fr.md) · [Español](docs/es.md) · [Português](docs/pt-BR.md) · [Italiano](docs/it.md)

<p align="center">
  <img src="docs/assets/signal.svg" width="100%" alt="AI Sound Skill">
</p>

<p align="center"><strong>Sound effects for games and short films, synced to the action by Codex.</strong></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=en">▶ Listen in 24s</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=en">Five sports</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=en">Moon Duel</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/AI_Sound_Skill/examples/packs.html">Sound library</a></p>

[![Listen in 24s · Five sports / Moon Duel](examples/sports-duel.jpg)](https://zhuxu317.github.io/AI_Sound_Skill/examples/showreel.html?lang=en)

Each play runs twice at matched loudness. Hear 2 seconds of synth (A), then 2 seconds of the Skill mix (B).　[MP4](examples/showreel.mp4?raw=true) · [WAV](examples/showreel.wav?raw=true)

| Play in your browser | What to listen for |
| :--- | :--- |
| [Five sports](https://zhuxu317.github.io/AI_Sound_Skill/examples/sports.html?lang=en) | Time your shot, then press **R** to replay it with the other mix. Listen for the bounce and the shoe squeak. |
| [Moon Duel](https://zhuxu317.github.io/AI_Sound_Skill/examples/duel.html?lang=en) | Press **Space** to block and **J** to counter. Hear the blade cut through the air and ring on impact. |

Both games support ten languages. Use **1 / 2** to switch sounds as you play.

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

## Downloads

| Install one | Best for | CC0 sounds |
| :--- | :--- | ---: |
| [Core · 8.5 MiB](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer.zip) | Small games, UI, footsteps and impacts | 317 |
| [Full · 216 MiB](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/game-sfx-engineer-full.zip) | Everything in Core plus sports, city scenes, nature and more foley | 1,601 |

Unzip the download and put `game-sfx-engineer` in `~/.codex/skills/`.

## Sound sources and commercial use

Core and Full use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) sounds. Commercial use is allowed without attribution. Counts below include alternate takes and edits in Full.

| Source and credits | Examples | Clips |
| :--- | :--- | ---: |
| [OpenGameArt](CREDITS.md#opengameart) | Gunfire, sword clashes, magic and movement | 753 |
| [Nox Sound Design](CREDITS.md#nox-sound-design) | Footsteps on different surfaces, cars and trucks | 318 |
| [Kenney](CREDITS.md#kenney) | UI, impacts, cards and dice | 238 |
| [BigSoundBank](CREDITS.md#bigsoundbank) | Shoe squeaks, doors, appliances and animals | 163 |
| [Freesound](CREDITS.md#freesound) | Dribbles, racket strikes, rain and city ambience | 98 |
| [Meta Creative Audio · Meta Piano](CREDITS.md#meta-piano) | Five piano notes at four velocities each | 20 |
| [Wikimedia Commons](CREDITS.md#wikimedia-commons) | Trains, streams, wind and birds | 10 |
| [Sensing the Forest · Zenodo](CREDITS.md#sensing-the-forest) | Dawn birds in a pine forest in Surrey, UK | 1 |

[Browse 266 source pages by creator](CREDITS.md) · [Check a file’s source and license](catalog.csv) · [Sports recording notes](packs/sports/README.md)

### Separate downloads containing noncommercial recordings

These three packs include [CC BY-NC 3.0 / 4.0](AUDIO.md#noncommercial) recordings. When sharing them or mixes that use them, credit the creators, link the sources and licenses, and indicate changes. **Commercial use requires separate permission, even with credit.**

[Game-Lab-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/AI_Sound_Skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[Per-clip licenses and credit example](AUDIO.md#noncommercial)

---

[Setup and technical guide (中文)](GUIDE.md)　·　[Demo credits](examples/showreel-credits.md)　·　[CC0](game-sfx-engineer/AUDIO.md)　·　[Code license · MIT](LICENSE)
