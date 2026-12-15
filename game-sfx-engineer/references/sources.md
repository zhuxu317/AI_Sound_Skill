# Source selection and editing

The bundled recordings are documented per take in [core/pack.json](../assets/core/pack.json), [kenney/pack.json](../assets/kenney/pack.json) and [expansion/pack.json](../assets/expansion/pack.json). The original library pages are [Tinysized SFX by Vehicle](https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx), [The Free Firearm Sound Library by Ben Jaszczak and team](https://opengameart.org/node/21826), [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds), [RPG Audio](https://kenney.nl/assets/rpg-audio), [Interface Sounds](https://kenney.nl/assets/interface-sounds), [Digital Audio](https://kenney.nl/assets/digital-audio), [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds), [Casino Audio](https://kenney.nl/assets/casino-audio) and [80 CC0 RPG SFX by rubberduck](https://opengameart.org/node/86018). The default releases used here carry [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The designed explosion combines several recordings and a procedural rumble.

## Pick a subset

Use `search --groups` before building. The default kit contains 87 events and 317 distinct PCM takes. Use `@steps`, `@impact`, `@room`, `@loot`, `@fantasy`, `@space`, `@table`, `@interface` or `@arcade` with search or build. Preserve the original event IDs for existing games. Sample groups can be combined with explicit IDs. Choose a few when the bundle is size-sensitive.

```sh
python3 "$SKILL/scripts/sfx.py" search @steps
python3 "$SKILL/scripts/sfx.py" build step_grass step_snow step_wood door_open --out terrain.js
```

Keep `step` as the original earth/boot choice. Use `step_concrete`, `step_carpet`, `step_wood`, `step_grass`, `step_snow` or `step_boot` where appropriate. A glass tap is not a shatter. Check the specific action before substitution. Electronic sounds in the arcade, interface and sci-fi groups are intentional.

## Optional CC0 packs

The compact skill ZIP contains the default bank only. Put each add-on manifest and its audio files under the corresponding `$SKILL/optional/<pack>/` directory. Within the source repository the tools also look under `packs/<pack>/`. Short one-shots use `pack.json` in field, foley, motion or arcana. Only include the events your game needs. Use `--pack path/to/pack.json` for an arbitrary folder.

```sh
python3 "$SKILL/scripts/sfx.py" search --extras --groups
python3 "$SKILL/scripts/sfx.py" search --extras @field
python3 "$SKILL/scripts/sfx.py" build --extras field_single field_short field_long --out sounds.js
python3 "$SKILL/scripts/sfx.py" ambience
python3 "$SKILL/scripts/sfx.py" ambience loop --out build/loops
```

For a preset sequence, use an uninterrupted take that fits the visible action. For variable duration, the field pack ships a separately edited `dynamic.wav`, `loop.json` and `hold.js`. Decode this WAV once, then use `GameAudioHold.start(context, buffer, timing, effectsBus)` on press and call the returned handle's `release()` on release or `stop()` on cancel, pause, blur and scene teardown. Avoid retriggering on each frame. Check rapid taps and sustained playback independently.

The nature pack uses `ambience.json` with separate long tracks. Run `ambience` with an ID or keyword, optionally adding `--out` for an export with its source metadata. Stream these from the game assets on an independent bus. Honor the loop flag, fade transitions and avoid restarting an existing bed. For sample-accurate looping, decode a suitable clip to an AudioBuffer and verify its seam. Retain the original stereo channels. Check codec support on each target device.

## Optional workshop recordings

[Ore.e Refineries](https://oree.storijapan.net/praxis/sound-of-work/) grants permission to edit, remix, share and use the recordings commercially. Preserve the authors and separate [COOL 1.0](https://oree.storijapan.net/cool/) notice from the workshop manifest. Do not label them CC0. Use this pack only when compatible with the requested distribution. This pack is distributed separately by the author. It is excluded from the install ZIP and default search and build. The source repository includes tools/prepare_workshop.py for preparing a local pack. Select `anvil`, `forge`, `steel`, `pulley`, `pressure`, `motor_end` or `furnace`.

```sh
python3 "$SKILL/scripts/sfx.py" build anvil steel --pack /path/to/optional/workshop/pack.json --out workshop.js
```

## Extract sound from a permitted local video

Verify the specific file, author, acquisition method, audio track and downstream use. Prefer original recordings or isolated effects over mixed tracks. Confirm the intended segment is free of unlicensed music, dialogue and third-party recordings. Keep the terms and original credit information. [CC0](https://creativecommons.org/publicdomain/zero/1.0/) covers only rights held by the person making the dedication. For [CC BY](https://creativecommons.org/licenses/by/4.0/), retain required notices and credit the creator, link to the original and license, and state edits. Check exceptions on the individual asset page. A movie-wide license may exclude individual sound files. Do not include recordings limited to synchronization in an extractable bank.

The following example assumes an authorized local copy of [Extemporalist's Mission Creek recording](https://commons.wikimedia.org/w/index.php?title=File:After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm&oldid=948987582). It requires FFmpeg. Time is measured from the start of the selected audio stream. Gain is specific to this quiet clip.

```sh
python3 "$SKILL/scripts/video_clip.py" mission.webm --start 12 --duration 4 \
  --out field-clips --name gulls --highpass 70 --gain-db 24 \
  --author Extemporalist --license CC0-1.0 --license-url https://creativecommons.org/publicdomain/zero/1.0/ \
  --source 'https://commons.wikimedia.org/w/index.php?title=File:After_Sunset_on_the_Sandbar_at_the_Mouth_of_Mission_Creek.webm&oldid=948987582' \
  --rights-note 'Own work marked CC0. The author describes gulls and waves in the soundtrack.'
```

This produces a stereo WAV and provenance JSON with time range, file hashes and exact filters. Rights notes are caller-supplied. Audition before use. Preserve stereo for environmental playback. If a positional one-shot is appropriate, feed a short approved clip into the mono preparer below and retain the original provenance record alongside the pack. Avoid short repeated animal calls in a continuous loop.

## Add local one-shots

Use the directory containing SKILL.md as `$SKILL`. Check the terms for both game distribution and redistribution of individual files. A free download or permission to use a sound in a finished game does not establish permission to include the raw audio in a reusable kit. Keep unclear sources out of the kit. Record any required attribution in the game's visible credits as well as the metadata.

```sh
# Example for the project's own recorded takes. Supply the actual source and rights.
python3 "$SKILL/scripts/prepare.py" garden_gate door-a.wav door-b.wav \
  --out audio-src/door --author "Project audio team" --source "Project field recordings" \
  --license "Project-owned" --tags wooden door 关门
python3 "$SKILL/scripts/sfx.py" search --pack audio-src/door/pack.json 关门
python3 "$SKILL/scripts/sfx.py" build garden_gate step --pack audio-src/door/pack.json --out foley.js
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
