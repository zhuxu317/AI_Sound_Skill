// Standalone Web Audio player. Load the bank (and optional synth) before create().
(function (root) {
  "use strict";

  const FADE = 0.008;
  const SYNTH_RATE = 32000;
  const SYNTH_VARIANTS = 4;
  const decoded = new WeakMap();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const number = (v, fallback) => Number.isFinite(v) ? v : fallback;
  const limit = (v, fallback) => Math.max(1, Math.floor(number(v, fallback)));

  // An immutable clip can be shared by several players on the same context.
  function decode(ctx, clip) {
    if (!decoded.has(ctx)) decoded.set(ctx, new WeakMap());
    const cache = decoded.get(ctx);
    if (cache.has(clip)) return cache.get(clip);
    const bytes = root.atob(clip.pcm);
    if (!bytes.length || bytes.length % 2) throw new Error("Invalid PCM16 clip");
    const buffer = ctx.createBuffer(1, bytes.length / 2, clip.rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const u = bytes.charCodeAt(2 * i) | (bytes.charCodeAt(2 * i + 1) << 8);
      data[i] = (u < 32768 ? u : u - 65536) / 32768;
    }
    cache.set(clip, buffer);
    return buffer;
  }

  function peakControl(ctx) {
    if (!ctx.createWaveShaper) {
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -6;
      compressor.ratio.value = 20;
      compressor.attack.value = 0;
      return compressor;
    }
    // Zero lookahead. Linear through +/-0.75, then smoothly flatten at +/-0.875.
    const node = ctx.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) {
      const x = i / 1024 - 1;
      const over = Math.max(0, Math.abs(x) - 0.75);
      curve[i] = x - Math.sign(x) * 2 * over * over;
    }
    node.curve = curve;
    return node;
  }

  function create({ context, output, bank = root.GameSFXBank, volume = 0.7,
                    maxVoices = 16, random = Math.random, mode = "sample" } = {}) {
    if (!bank || !bank.events) throw new TypeError("GameSFXBank.events is required");
    if (mode !== "sample" && mode !== "synth") throw new TypeError("Invalid GameSFX mode");
    const external = context || (output && output.context);
    const ctx = external || new (root.AudioContext || root.webkitAudioContext)();
    const offline = typeof ctx.startRendering === "function";
    const events = new Map();
    const voices = new Set(); // Includes future starts and fading tails until onended.
    let disposed = false;
    let muted = false;
    maxVoices = limit(maxVoices, 16);
    volume = Math.max(0, number(volume, 0.7));

    for (const [id, config] of Object.entries(bank.events)) {
      const clips = config.clips || [];
      const buffers = mode === "sample" && clips.length
        ? clips.map(clip => decode(ctx, clip)) : new Array(SYNTH_VARIANTS);
      const trim = mode === "synth" || !clips.length ? number(config.synthGain, 1) : 1;
      events.set(id, { config, buffers, trim, previous: -1, last: -Infinity });
    }

    const master = ctx.createGain();
    const peaks = peakControl(ctx);
    master.gain.value = volume;
    master.connect(peaks);
    peaks.connect(output || ctx.destination);

    function updateVolume() {
      if (disposed || ctx.state === "closed") return;
      const value = muted ? 0 : volume;
      if (!offline && ctx.state === "running" && master.gain.setTargetAtTime) {
        master.gain.setTargetAtTime(value, ctx.currentTime, 0.004);
      } else {
        master.gain.value = value;
      }
    }

    function release(voice) {
      if (!voices.delete(voice)) return;
      voice.source.onended = null;
      if (voice.tail) voice.tail.onended = null;
      for (const node of voice.nodes) node.disconnect();
    }

    function stop(voice, time) {
      if (!voices.has(voice) || time >= voice.end) return;
      if (time <= voice.start) {
        // A pending source must never make it to the bus, even on a later resume.
        voice.source.stop(ctx.currentTime);
        if (voice.tail) voice.tail.stop(ctx.currentTime);
        release(voice);
        return;
      }
      const end = Math.min(voice.end, time + FADE);
      voice.end = time;
      voice.gain.cancelScheduledValues(time);
      voice.gain.setValueAtTime(voice.level, time);
      voice.gain.linearRampToValueAtTime(0, end);
      if (!voice.tail || end < voice.blendEnd) voice.source.stop(end);
      if (voice.tail) voice.tail.stop(end);
    }

    // A held sound owns one voice. On release, the recorded ending takes over
    // through the same pan, distance, level and scheduled voice cuts.
    function finish(voice, when) {
      if (!voices.has(voice) || voice.tail) return false;
      const { source, start, body, nodes, rate } = voice;
      const { tailStart, fade } = voice.event.config.sustain;
      const time = Math.max(ctx.currentTime, number(when, ctx.currentTime));
      if (time >= voice.end) return false;
      if (time < start) {
        stop(voice, time);
        return true;
      }
      const blendEnd = time + fade / rate;
      const tail = ctx.createBufferSource();
      const mix = ctx.createGain();
      tail.buffer = source.buffer;
      tail.playbackRate.value = rate;
      tail.connect(mix);
      mix.connect(nodes[2]);
      nodes.push(tail, mix);
      body.gain.setValueAtTime(1, time);
      body.gain.linearRampToValueAtTime(0, blendEnd);
      mix.gain.setValueAtTime(0, time);
      mix.gain.linearRampToValueAtTime(1, blendEnd);
      source.onended = null;
      tail.onended = () => release(voice);
      Object.assign(voice, { tail, blendEnd });
      tail.start(time, tailStart);
      source.stop(Math.min(blendEnd, voice.end + FADE));
      const natural = time + (tail.buffer.duration - tailStart) / rate;
      if (voice.end < natural) tail.stop(voice.end + FADE);
      voice.end = Math.min(voice.end, natural);
      return true;
    }

    // Check the new interval at each existing start within it. Calls for different
    // IDs may be out of order during offline rendering. Commit steals only on success.
    function plan(voice) {
      const { event, start, end, priority } = voice;
      const overlap = [];
      const times = new Set([start]);
      for (const v of voices) {
        if (v.end <= start || v.start >= end) continue;
        overlap.push(v);
        if (v.start > start) times.add(v.start);
      }
      const cuts = new Map();
      for (const time of [...times].sort((a, b) => a - b)) {
        const busy = overlap.filter(v => !cuts.has(v) && v.start <= time && v.end > time);
        const same = busy.filter(v => v.event === event);
        if (same.length >= limit(event.config.voices, maxVoices)) {
          cuts.set(same[0], time);
        } else if (busy.length >= maxVoices) {
          const victim = busy.reduce((a, b) => b.priority < a.priority ||
            (b.priority === a.priority && b.start < a.start) ? b : a);
          if (victim.priority > priority || (victim.priority === priority && victim.start > start)) {
            if (time === start) return null;
            // A later reservation can steal this voice, but its opening still plays.
            cuts.set(voice, time);
            break;
          }
          cuts.set(victim, time);
        }
      }
      return cuts;
    }

    function trigger(id, opts = {}, held = false) {
      const event = events.get(id);
      if (disposed || ctx.state === "closed" || !event) return null;
      const { config, buffers, previous } = event;
      if (held && (mode !== "sample" || !config.sustain || !config.clips?.length)) return null;
      const requested = number(opts.when, 0);
      const time = Math.max(ctx.currentTime, requested);
      if (time - event.last + 1e-9 < Math.max(0, number(config.cooldown, 0))) return null;

      const skip = buffers.length > 1 && previous >= 0;
      let variant = Math.floor(clamp(random(), 0, 1 - Number.EPSILON) * (buffers.length - Number(skip)));
      if (skip && variant >= previous) variant++;
      if (!buffers[variant]) {
        if (typeof root.synthSfx !== "function") throw new Error("synthSfx is required for " + id);
        const data = root.synthSfx(id, variant, SYNTH_RATE);
        const buffer = ctx.createBuffer(1, data.length, SYNTH_RATE);
        buffer.getChannelData(0).set(data);
        buffers[variant] = buffer;
      }
      const buffer = buffers[variant];
      const rate = 1 + (2 * random() - 1) * clamp(number(config.pitch, 0), 0, 0.95);
      const priority = number(config.priority, 0);
      const distance = clamp(number(opts.distance, 0), 0, 1);
      const pan = clamp(number(opts.pan, 0), -1, 1);
      const power = clamp(number(opts.power, 1), 0, 1);
      const level = Math.max(0, number(config.gain, 1)) * Math.max(0, number(opts.gain, 1))
        * power * event.trim / (1 + 3 * distance);

      // Synthesis may have advanced a live clock considerably on the first play.
      const start = Math.max(time, ctx.currentTime);
      const end = held ? Infinity : start + buffer.duration / rate;
      const voice = { event, start, end, priority, level };
      const cuts = plan(voice);
      if (!cuts) return null;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const nodes = [source];
      if (held) {
        const { loopStart, loopEnd, tailStart, fade } = config.sustain;
        if (![loopStart, loopEnd, tailStart, fade].every(Number.isFinite) ||
            !(0 <= loopStart && loopStart < loopEnd && loopEnd <= tailStart &&
              fade > 0 && tailStart + fade < buffer.duration)) {
          throw new RangeError("Invalid sustain points for " + id);
        }
        source.loopStart = loopStart;
        source.loopEnd = loopEnd;
        source.loop = true;
        voice.body = ctx.createGain();
        voice.rate = rate;
        nodes.push(voice.body);
      }
      if (distance > 0) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = Math.min(ctx.sampleRate * 0.45, 18000) * Math.pow(0.06, distance);
        filter.Q.value = -3;
        nodes.push(filter);
      }
      if (ctx.createStereoPanner) {
        const stereo = ctx.createStereoPanner();
        stereo.pan.value = pan;
        nodes.push(stereo);
      } else if (pan && ctx.createPanner) {
        const panner = ctx.createPanner();
        panner.panningModel = "equalpower";
        panner.setPosition(pan, 0, -Math.sqrt(1 - pan * pan));
        nodes.push(panner);
      }
      const amp = ctx.createGain();
      amp.gain.value = level;
      nodes.push(amp);
      for (let i = 1; i < nodes.length; i++) nodes[i - 1].connect(nodes[i]);
      amp.connect(master);
      Object.assign(voice, { source, nodes, gain: amp.gain });
      source.onended = () => release(voice);
      source.start(start);
      voices.add(voice);
      for (const [victim, at] of cuts) stop(victim, at);
      event.previous = variant;
      event.last = start;
      const handle = { variant, stop: () => stop(voice, ctx.currentTime) };
      if (held) handle.release = when => finish(voice, when);
      return handle;
    }

    function stopAll() {
      const now = ctx.currentTime;
      for (const voice of voices) stop(voice, now);
      for (const event of events.values()) event.last = -Infinity;
    }

    return {
      context: ctx,
      get activeCount() {
        // An offline render may end in the middle of a clip without an ended event.
        if (ctx.state === "closed") return 0;
        const now = ctx.currentTime;
        let count = 0;
        for (const v of voices) if (v.start <= now && now < v.end) count++;
        return count;
      },
      async unlock() {
        if (disposed || ctx.state === "closed") return false;
        if (!offline && ctx.state !== "running") await ctx.resume();
        return !disposed && (offline || ctx.state === "running");
      },
      play: (id, opts) => trigger(id, opts),
      hold: (id, opts) => trigger(id, opts, true),
      stopAll,
      setVolume(v) {
        volume = Math.max(0, number(v, volume));
        updateVolume();
      },
      mute(flag = true) {
        muted = Boolean(flag);
        updateVolume();
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        for (const voice of voices) {
          voice.source.stop(ctx.currentTime);
          if (voice.tail) voice.tail.stop(ctx.currentTime);
          release(voice);
        }
        events.clear();
        master.disconnect();
        peaks.disconnect();
        if (!external && ctx.state !== "closed") return ctx.close();
      }
    };
  }

  root.GameSFX = { create };
})(globalThis);
