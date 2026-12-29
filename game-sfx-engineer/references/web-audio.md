# Web Audio integration

Set `SKILL` to the absolute directory containing this SKILL.md. Run commands in the game project. The bundler writes a classic browser script with base64 mono PCM and the player. It uses no fetch, CDN or game-time Python dependency.

## Select a delivery format

```sh
# Use a separate script loaded before game logic.
python3 "$SKILL/scripts/sfx.py" build shot metal step --out game-sfx.js

# Put <!--SFX_BUNDLE--> once before the game's first audio call in the source template.
python3 "$SKILL/scripts/sfx.py" build swing metal step --template game.template.html --out game.html

# Build a small JS file with no recorded audio. It synthesizes and caches four takes per event.
python3 "$SKILL/scripts/sfx.py" build shot metal --mode synth --out small-sfx.js
```

Use `search --groups` and select a group such as `build @steps door_open --out home.js` when the whole collection is useful. For smaller games explicitly bundle only the surfaces in the level. Coordinate code and bank IDs to prevent a silently missing cue.

Keep a source template separate from a generated page. The builder refuses to overwrite a file unless given `--force`. For an existing single-file game, edit a working copy first and preserve any existing asset pipeline. Use a single bundle per page. Its globals are `GameSFXBank`, `GameSFX`, and, when enabled, `synthSfx`. Wrap or adapt them if the host already uses those names.

`--variants 2` reduces recorded size while retaining alternation. `--mode both` allows a runtime comparison via `GameSFX.create({mode:"synth"})` or the default sample mode. Both synth-capable modes accept only IDs marked +DSP in search. In synth-only bundles the default player automatically uses DSP. The first synthesis of a variant consumes CPU, so prefer predecoded samples for timing-critical cues on a slow device.

## Connect a game

```js
let sfx;
async function enableSound() {
  try {
    sfx ??= GameSFX.create({volume: 0.65, maxVoices: 12});
    return await sfx.unlock();
  } catch (error) {
    console.warn("Sound unavailable", error);
    return false;
  }
}
// Call in the actual Start or Resume click handler, before unrelated async work.
// Let gameplay start even if the audio device is unavailable.
startButton.addEventListener("click", () => {
  void enableSound();
  startGame();
});

function onFirstContact(closingSpeed, screenX, screenWidth) {
  if (closingSpeed <= 0 || sfx?.context.state !== "running") return;
  const power = Math.min(1, Math.sqrt(closingSpeed / 620)); // Tune to the game units.
  sfx.play("metal", {power, pan: 2 * screenX / screenWidth - 1});
}
```

Use a contact-begin event with a threshold. If the physics engine emits multiple contacts, coalesce by object pair and simulation tick. Link swing and impact to different animation markers. A switch to a distant camera should lower both level and brightness. The demo player's `distance` is a normalized artistic control. Use the engine's 3D mixer where actual 3D positioning is required.

| API | Behavior |
| --- | --- |
| `create({context, output, bank, mode, maxVoices, volume, random})` | All optional. Pass existing AudioContext and a node on its SFX bus to share a mixer. Defaults include 16 voices and volume 0.7. A seeded random function aids replay tests. |
| `await unlock()` | Call from a gesture. Returns a boolean. Reuse the instance across pauses. |
| `play(id, {power, pan, distance, gain, when})` | Synchronous. Power and distance range from 0 to 1, pan from −1 to 1. Gain multiplies the preset level. Schedule in audio-context seconds, chronologically for each ID. Returns a handle with a zero-based variant and stop(), or null on rejection. |
| `activeCount` | Current voices, excluding later starts and release ramps. |
| `mute(true)`, `setVolume(0.5)` | Independent mute and gain. Connect to the existing settings UI. |
| `stopAll()`, `dispose()` | Cancel queued sounds on scene change. Dispose on teardown. Only the internally created context is closed. |

The output stage rounds large peaks. Still leave headroom for music, other buses and resampling. For shooting or other fast repetition, tune the per-ID cooldown in seconds below the shortest intended interval. A higher priority protects important cues when voice capacity is full. A muted game should never play a backlog after resuming.

## Continuous actions

In sample mode, build a bank with `build --extras held_sewing_machine --out machine.js`. After unlocking audio, keep the handle for the duration of a press.

```js
let action
function onPress() {
  action ??= player.hold("held_sewing_machine", {pan: 0.2})
}
function onRelease() {
  action?.release()
  action = null
}
function onCancel() {
  player.stopAll()
  action = null
}
```

For a timed demo call `action?.release(player.context.currentTime + 2)` to start the recorded ending after two seconds. The ending adds its own duration. A quick `action?.stop()` cancels only this sound. Clean up held sounds on lost pointer capture, blur, pause and resets. Use `play(id)` for one pass. The hold API returns null for cues without a recorded sustain, for synthetic banks or when the voice cannot be scheduled. The exported WAV bank includes the same loop and ending markers under `sustain` in seconds.

## Optional room reflections

When a cue needs room reflections, the full kit adds `optional/rooms/` (in a checkout, `packs/rooms/`). Run its `bundle.py` to list the recorded spaces, then `bundle.py stairs hall --out rooms.js` with Python. Load the result alongside the cue bank. The offline `index.html` compares the same four recordings across rooms. Its sources are processed CC0 MP3 previews, intended for game sound design.

After a user gesture, use one context for both the reverb and the game. Create a bus with `const bus = await GameSFXRooms.create(ctx)`, call `bus.select("stairs", 0.35)` and route the player with `GameSFX.create({context: ctx, output: bus.input})`. Select spaces at quiet transitions because a change clears the old tail. Call `bus.select(null)` for dry playback. Keep headroom on the final mix, use a separate dry bus for UI and call `bus.dispose()` at teardown.
