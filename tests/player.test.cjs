"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { atob } = require("node:buffer");
const vm = require("node:vm");
const script = new vm.Script(readFileSync(require.resolve("../game-sfx-engineer/assets/player.js"), "utf8"));

function param() {
  return {
    events: [],
    setTargetAtTime(value, time, decay) { this.events.push(["target", value, time, decay]); },
    setValueAtTime(value, time) { this.events.push(["set", value, time]); },
    cancelScheduledValues(time) { this.events.push(["cancel", time]); },
    linearRampToValueAtTime(value, time) { this.events.push(["ramp", value, time]); }
  };
}

// The test clock moves only when a test advances it. End callbacks can arrive late.
class Context {
  currentTime = 0;
  sampleRate = 48000;
  state = "suspended";
  resumes = 0;
  closes = 0;
  buffers = [];
  nodes = [];
  destination = { context: this };
  async resume() { this.resumes++; this.state = "running"; }
  async close() { this.closes++; this.state = "closed"; }
  createBuffer(channels, length, sampleRate) {
    assert.equal(channels, 1);
    const samples = new Float32Array(length);
    const buffer = { sampleRate, duration: length / sampleRate, getChannelData: () => samples };
    this.buffers.push(buffer);
    return buffer;
  }
  node(kind, fields) {
    const node = {
      kind, context: this, ...fields,
      connect(target) { this.target = target; },
      disconnect() { this.target = null; }
    };
    this.nodes.push(node);
    return node;
  }
  all(kind) { return this.nodes.filter(n => n.kind === kind); }
  createGain() { return this.node("gain", { gain: param() }); }
  createStereoPanner() { return this.node("pan", { pan: param() }); }
  createBiquadFilter() { return this.node("filter", { frequency: param(), Q: param() }); }
  createWaveShaper() { return this.node("shaper"); }
  createBufferSource() {
    return this.node("source", {
      playbackRate: param(), stops: [],
      start(at, offset) { this.startTime = at; this.offset = offset; },
      stop(at) { this.stops.push(at); }
    });
  }
}

function clip(samples = new Int16Array(8000), rate = 8000) {
  const bytes = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => bytes.writeInt16LE(v, 2 * i));
  return { rate, pcm: bytes.toString("base64") };
}
const second = clip();
function load(configs, synthSfx) {
  const events = {};
  for (const [id, config] of Object.entries(configs)) events[id] = { clips: [second], ...config };
  const globals = { atob, AudioContext: Context, GameSFXBank: { events }, synthSfx };
  const keys = Object.keys(globals);
  script.runInNewContext(globals);
  assert.deepEqual(Object.keys(globals), [...keys, "GameSFX"]);
  return globals.GameSFX;
}
function offline() {
  const context = new Context();
  context.startRendering = () => assert.fail("Only the host may start rendering");
  context.resume = () => assert.fail("Do not resume an OfflineAudioContext");
  return context;
}

const sustain = {loopStart:0.2, loopEnd:0.6, tailStart:0.6, fade:0.05};

test("hold loops only the body and releases once via the same effects chain", () => {
  const ctx = offline();
  const sfx = load({ motor: {sustain}, flat:{} }).create({context:ctx});
  assert.equal(sfx.hold("flat"), null);
  const handle = sfx.hold("motor", {distance:0.4, pan:-0.6});
  const [body] = ctx.all("source");
  assert.equal(body.loopStart, 0.2);
  assert.equal(body.loopEnd, 0.6);
  assert.equal(body.loop, true);
  ctx.currentTime = 8;
  assert.equal(sfx.activeCount, 1);
  assert.equal(handle.release(), true);
  assert.equal(handle.release(), false);
  const tail = ctx.all("source")[1];
  assert.equal(tail.offset, 0.6);
  assert.equal(tail.startTime, 8);
  assert.equal(body.target.target, tail.target.target);
  assert.deepEqual(body.stops,[8.05]);
  assert.equal(body.onended,null);
  ctx.currentTime = 8.2;
  assert.equal(sfx.activeCount, 1);
  handle.stop();
  assert.equal(sfx.activeCount, 0);
  assert.deepEqual(tail.stops, [8.2+0.008]);
  tail.onended();
  assert.equal(tail.target,null);
  assert.equal(body.target,null);
  assert.equal(handle.release(),false);
});

test("a scheduled cut also bounds the recorded ending and stopAll cancels pending layers", () => {
  const ctx = offline();
  const sfx = load({motor:{sustain}, cue:{priority:10}}).create({context:ctx,maxVoices:1});
  sfx.play("cue",{when:3});
  const handle = sfx.hold("motor");
  assert.equal(handle.release(2.9),true);
  const [,body,tail] = ctx.all("source");
  assert.deepEqual(tail.stops,[3.008]);
  assert.equal(body.stops.at(-1),2.9+0.05);
  sfx.stopAll();
  assert.equal(body.target,null);
  assert.equal(tail.target,null);
  assert.equal(sfx.activeCount,0);
});

test("hold ignores synth banks and rejects bad ranges without stealing a voice", () => {
  const sound = load({bad:{sustain:{...sustain,tailStart:1}}, cue:{}});
  assert.equal(sound.create({mode:"synth"}).hold("bad"),null);
  const ctx = offline();
  const sfx = sound.create({context:ctx,maxVoices:1});
  sfx.play("cue");
  assert.throws(()=>sfx.hold("bad"),/Invalid sustain/);
  assert.deepEqual(ctx.all("source")[0].stops,[]);
  const future = load({motor:{sustain}}).create({context:ctx});
  assert.equal(future.hold("motor",{when:1}).release(),true);
  assert.equal(ctx.all("source").at(-1).target,null);
});

test("plain script, default context, gesture unlock, volume and owned cleanup", async () => {
  const player = load({ bell: {} }).create();
  const ctx = player.context;
  const master = ctx.all("gain")[0];
  assert.equal(master.gain.value, 0.7);
  assert.equal(master.target.target, ctx.destination);
  const ready = player.unlock();
  assert.equal(ctx.resumes, 1);
  await ready;
  await player.unlock();
  assert.equal(ctx.resumes, 1);
  player.mute(true);
  player.setVolume(0.25);
  player.mute(false);
  assert.deepEqual(master.gain.events.map(e => e[1]), [0, 0, 0.25]);
  assert.equal(player.play("unknown"), null);
  assert.equal(player.play("bell").variant, 0);
  player.play("bell", { when: 2 });
  await player.dispose();
  player.dispose();
  assert.equal(ctx.closes, 1);
  assert.equal(player.activeCount, 0);
  assert.ok(ctx.nodes.every(n => n.target === null));
  assert.equal(player.play("bell"), null);
  assert.equal(await player.unlock(), false);
});

test("predecode raw signed LE samples once per context, isolate instances and outputs", () => {
  const sound = clip([-32768, -1, 0, 1, 32767], 44100);
  const api = load({ tick: { clips: [sound] } });
  const ctx = new Context();
  const output = ctx.createGain();
  const a = api.create({ output });
  const b = api.create({ context: ctx });
  assert.equal(a.context, ctx);
  assert.equal(ctx.buffers.length, 1);
  const [buffer] = ctx.buffers;
  assert.equal(buffer.sampleRate, 44100);
  assert.deepEqual([...buffer.getChannelData(0)], [-1, -1 / 32768, 0, 1 / 32768, 32767 / 32768]);
  assert.equal(ctx.all("shaper")[0].target, output);
  a.play("tick");
  b.play("tick");
  a.dispose();
  assert.equal(ctx.closes, 0);
  assert.equal(b.activeCount, 1);
  const source = ctx.all("source")[1];
  assert.equal(source.buffer, buffer);
  source.onended();
  assert.equal(b.activeCount, 0);
  assert.equal(source.target, null);
  const other = api.create();
  assert.notEqual(other.context.buffers[0], buffer);
});

test("seeded variation avoids adjacent repeats and keeps pitch inside the event range", () => {
  const api = load({ tick: { clips: [clip(), clip(), clip()], pitch: 0.025 } });
  const player = api.create({ random: () => 0 });
  const seq = Array.from({ length: 4 }, () => player.play("tick").variant);
  assert.deepEqual(seq, [0, 1, 0, 1]);
  assert.ok(player.context.all("source").every(s => s.playbackRate.value === 0.975));
  const high = api.create({ random: () => 0.99999 });
  assert.equal(high.play("tick").variant, 2);
  assert.equal(high.play("tick").variant, 1);
});

test("empty clips and forced synth use cached 32 kHz data and a fresh start time", () => {
  const calls = [];
  const ctx = new Context();
  ctx.currentTime = 4;
  const api = load({ a: { clips: [], cooldown: 0.035 }, b: {} }, (id, variant, rate) => {
    calls.push([id, variant, rate]);
    ctx.currentTime += 0.125;
    return new Float32Array(3200).fill(0.5);
  });
  const a = api.create({ context: ctx, random: () => 0 });
  assert.equal(a.play("a", { when: 0 }).variant, 0);
  assert.equal(ctx.all("source")[0].startTime, 4.125);
  assert.equal(a.activeCount, 1);
  assert.equal(a.play("a"), null);
  ctx.currentTime += 0.1;
  assert.equal(a.play("a").variant, 1);
  ctx.currentTime += 0.1;
  assert.equal(a.play("a").variant, 0);
  assert.equal(ctx.all("source")[0].buffer, ctx.all("source")[2].buffer);
  const b = api.create({ context: offline(), mode: "synth", random: () => 0 });
  assert.equal(b.context.buffers.length, 0);
  assert.equal(b.play("b").variant, 0);
  assert.equal(b.play("b").variant, 1);
  assert.deepEqual(calls, [["a", 0, 32000], ["a", 1, 32000], ["b", 0, 32000], ["b", 1, 32000]]);
  assert.equal(b.context.buffers[0].getChannelData(0)[0], 0.5);
});

test("power, distance, pan and per-play gain feed a bounded master curve", () => {
  const p = load({ tone: { gain: 0.8 } }).create();
  const ctx = p.context;
  p.play("tone", { power: 0.5, distance: 2, pan: -2, gain: 0.5 });
  const source = ctx.all("source")[0];
  const filter = source.target;
  assert.equal(filter.type, "lowpass");
  assert.ok(filter.frequency.value > 0 && filter.frequency.value < 2000);
  assert.equal(filter.target.pan.value, -1);
  assert.equal(filter.target.target.gain.value, 0.05);
  const curve = ctx.all("shaper")[0].curve;
  assert.equal(curve[(curve.length - 1) / 2], 0);
  assert.ok(curve.every((v, i) => Math.abs(v) < 1 && (!i || v >= curve[i - 1])));
});

test("offline scheduling respects cooldown, per-event capacity and stopAll replay", async () => {
  const ctx = offline();
  const p = load({ bell: { voices: 1, cooldown: 0.035 } }).create({ context: ctx });
  await p.unlock();
  const first = p.play("bell", { when: 0.5 });
  assert.equal(p.play("bell", { when: 0.534 }), null);
  const next = p.play("bell", { when: 0.535 });
  assert.ok(first && next);
  assert.equal(p.activeCount, 0);
  const [a, b] = ctx.all("source");
  assert.equal(a.startTime, 0.5);
  assert.ok(a.stops[0] > 0.535 && a.stops[0] <= 0.545);
  assert.deepEqual(a.target.target.gain.events.at(-1), ["ramp", 0, a.stops[0]]);
  ctx.currentTime = 0.51;
  assert.equal(p.activeCount, 1);
  p.stopAll();
  assert.equal(p.activeCount, 0);
  assert.equal(b.target, null);
  assert.ok(a.stops.at(-1) < 0.535);
  assert.ok(p.play("bell"));
  first.stop();
  next.stop();
  assert.equal(p.activeCount, 1);
  p.dispose();
  assert.equal(ctx.closes, 0);
});

test("global stealing targets the oldest lowest priority voice and rejects weaker events", () => {
  const p = load({ a: { priority: 1 }, b: { priority: 3 }, c: { priority: 0 } })
    .create({ maxVoices: 2 });
  const ctx = p.context;
  p.play("a");
  ctx.currentTime = 0.1;
  p.play("a");
  ctx.currentTime = 0.2;
  assert.equal(p.play("c"), null);
  p.play("b");
  assert.equal(p.activeCount, 2);
  const [old, recent, high] = ctx.all("source");
  assert.equal(old.stops.length, 1);
  assert.equal(recent.stops.length, 0);
  assert.equal(high.stops.length, 0);
  old.onended();
  assert.equal(p.activeCount, 2);
  ctx.currentTime = 1.3;
  assert.equal(p.activeCount, 0);
  assert.ok(p.play("c")); // Natural ends release capacity even before onended.
});

test("queued non-overlapping sources remain cancellable, including individual stops", () => {
  const ctx = offline();
  const p = load({ a: {}, b: {} }).create({ context: ctx, maxVoices: 1 });
  const b = p.play("b", { when: 3 });
  p.play("a", { when: 1 });
  p.play("a", { when: 2 });
  assert.ok(ctx.all("source").every(n => n.stops.length === 0));
  b.stop();
  b.stop();
  assert.deepEqual(ctx.all("source")[0].stops, [0]);
  p.stopAll();
  assert.ok(ctx.all("source").every(n => n.target === null && n.stops[0] === 0));
  assert.ok(p.play("a"));
});

test("out-of-order IDs preserve an earlier opening and a later higher-priority reservation", () => {
  const ctx = offline();
  const p = load({ early: { priority: 1 }, late: { priority: 3 } })
    .create({ context: ctx, maxVoices: 1 });
  assert.ok(p.play("late", { when: 0.5 }));
  assert.ok(p.play("early", { when: 0.1 }));
  const [late, early] = ctx.all("source");
  assert.equal(late.stops.length, 0);
  assert.ok(early.stops[0] > 0.5 && early.stops[0] < 0.51);
  ctx.currentTime = 0.2;
  assert.equal(p.activeCount, 1);
  ctx.currentTime = 0.5;
  assert.equal(p.activeCount, 1);
  assert.equal(p.play("early"), null);
});

test("a closed offline context has no active voices even if rendering truncated a clip", () => {
  const ctx = offline();
  const p = load({ sound: {} }).create({ context: ctx });
  p.play("sound");
  ctx.currentTime = 0.4;
  assert.equal(p.activeCount, 1);
  ctx.state = "closed";
  assert.equal(p.activeCount, 0);
  assert.equal(p.play("sound"), null);
  p.dispose();
  assert.ok(ctx.nodes.every(n => n.target === null));
});
