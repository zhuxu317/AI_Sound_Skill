# Source selection and editing

The bundled recordings are documented per take in [core/pack.json](../assets/core/pack.json) and [kenney/pack.json](../assets/kenney/pack.json). The original library pages are [Tinysized SFX by Vehicle](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx), [The Free Firearm Sound Library by Ben Jaszczak and team](https://opengameart.org/node/21826) and [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds). The releases used here carry [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The designed explosion combines several recordings and a procedural rumble.

## Add local one-shots

Use the directory containing SKILL.md as `$SKILL`. Check the terms for both game distribution and redistribution of individual files. A free download or permission to use a sound in a finished game does not establish permission to include the raw audio in a reusable kit. Keep unclear sources out of the kit. Record any required attribution in the game's visible credits as well as the metadata.

```sh
# Example for the project's own recorded takes. Supply the actual source and rights.
python3 "$SKILL/scripts/prepare.py" door_close door-a.wav door-b.wav \
  --out audio-src/door --author "Project audio team" --source "Project field recordings" \
  --license "Project-owned" --tags wooden door 关门
python3 "$SKILL/scripts/sfx.py" search --pack audio-src/door/pack.json 关门
python3 "$SKILL/scripts/sfx.py" build door_close step --pack audio-src/door/pack.json --out foley.js
```

Use a new ID for each new sound. Pass `--pack` multiple times for separate additions. A custom pack uses the same structure as the bundled pack.json files. Relative paths must stay inside the pack. Keep private paths, keys and confidential metadata out of public builds. The builder embeds source labels and original file names.

The preparer accepts mono or stereo PCM16 WAV directly. For other formats it can invoke a local FFmpeg. Split long recordings manually into individual takes of at most 15 seconds. It downmixes, removes DC, trims silence, fades the edges and applies a sample peak ceiling of −3 dBFS. Use `--keep-attack` for a swell. Check for phase cancellation on downmix, cut-off attacks and audible noise. Match perceived volume across takes in the game mixer. Peak normalization alone cannot do that.

## Design choices

| Event | Useful cue | Avoid |
| --- | --- | --- |
| Metal vs. metal | Short contact, lower knock, irregular ringing. Vary ring length with material and damping. | Applying the full ring to a miss, or the same bright ring to wood. |
| Game gunshot | Distinct crack, short body, restrained recorded tail. Compare a single hit and a burst. | Identical stacked tails or large pitch swings on every hit. |
| Footstep | Different takes and surfaces. Match the visible plant and adjust power for gait. | Looping at idle or in the air. |
| UI and reward | Short mechanical feedback or an intentionally tuned signature. | Pitch drift that changes a recognizable cue. |

For custom AI sounds, use approved local files through the same preparer. Check the provider's output terms, retain a source record, and audition several dry takes before adding space. No external generation, billing or upload is part of these commands.
