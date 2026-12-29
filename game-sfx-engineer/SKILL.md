---
name: game-sfx-engineer
license: MIT for code and documentation. See AUDIO.md for the CC0 bank and external audio terms.
description: Design and integrate game sound effects when building action games, browser games or interactive prototypes, or improving game audio. Use for 游戏音效、打击感、刀剑碰撞、枪声、脚步、体育音效、拟音, repeated electronic beeps, material response, footsteps across surfaces, environmental interactions, fantasy and sci-fi cues, or sourcing reusable audio from licensed recordings and videos. Includes offline CC0 samples, procedural synthesis and a Web Audio player. Skip music, dialogue, silent deliverables and unrelated game edits.
---

# Game SFX Engineer

Give each important game action a recognizable sound, with a believable onset, material and perspective. Preserve the game's existing style, engine, controls, mute state and distribution constraints.

## Choose the sound

- Map the main events to a trigger, surface, priority and source. A short working list is enough. A missed swing gets air, a confirmed contact gets the material, and a blocked hit can add a short ring. Drive footsteps from actual footfalls or grounded travel, never frame count.
- For physical actions, start with matching project sounds or this kit's edited recordings. Use a few different takes before adding subtle pitch changes. Reserve bare tones for deliberately electronic feedback, retro art direction or an explicit comparison.
- Prefer a small embedded sample bank even for one HTML file. Use layered synthesis if recordings are disallowed, the byte budget is tight, or the direction is stylized. A game can also use existing music and a separate SFX bus.
- Resolve the skill directory from this file. Run `python3 "$SKILL/scripts/sfx.py" search` to see IDs, tags, variant counts and authors. Add a term such as `金属` or `wood` to filter. Use `search --groups` for category counts. For changing terrain look up `@steps` and map surface IDs to takes at the moment of contact. Use only matching events. The player's gain and concurrency defaults are tuned for short one-shots.
- For installed add-ons, run `search --extras --groups` and `ambience` as described in [optional audio](references/sources.md#optional-cc0-packs). Use `@fauna` for independent animal calls. For 体育音效 or sports, search `@sports`. Select separate regular and power takes by impact speed. See the sports table in the source guide. Separate paddle, bounce and goal contacts. Reserve the longer rally and dribbling recordings for scenes without live ball physics. For held actions check `@held` for recorded starts, loops and endings. Call `player.hold(id)` on press and `handle?.release()` on release. Stream long ambience separately.
- For jumps, use the [Foley terrain pairs](references/sources.md) in the full kit. Trigger takeoff and touchdown separately. Sample the surface again at landing, since it can differ from the one the player left.

## Integrate

- For a browser game, follow [Web Audio integration](references/web-audio.md) for a single file, separate JS, or a sample-free build. Keep the game playable if sound is unavailable. Unlock audio from a real gesture and make mute accessible.
- For Unity, Godot or another engine, export selected WAVs with `python3 "$SKILL/scripts/sfx.py" build metal swing step --wav --out assets/audio/combat`. Use the engine's mixer and positional one-shots. Keep pack.json for credits and variation settings. Adapt the destination to the project.
- For video excerpts, workshop recordings under separate terms, approved generated audio or a custom pack, follow [Source selection and editing](references/sources.md). Keep provenance with the output. Distinguish in-game playback rights from permission to distribute individual clips in a kit. This skill runs offline and needs no paid API.
- Scale impact level with closing speed or impulse, pan with listener-relative position, and dull distant sounds. Deduplicate sustained contacts in the simulation. Keep feedback audible under rapid input and avoid stacking a full-volume cue on every animation frame.

## Verify in context

Try the first input, a missed action, a hit, repeated hits, pause/resume, mute and restart. Check mobile unlock when practical. Confirm that the chosen files load offline if required, adjacent takes vary, and dense playback does not clip or bury essential feedback. Compare with the old sound at similar loudness when replacing conspicuously synthetic effects. Report what was rendered or tested, which sources were used and any remaining subjective or device checks.
