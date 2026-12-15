(function () {
  'use strict';

  const { abs, max, min, sin, tanh } = Math;
  const tau = 2 * Math.PI;

  function randomStream(seed) {
    let state = seed || 0x37a14b9d;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  // Reflections come from the dry signal only. Low-pass each bounce separately.
  function finish(dry, rate, room, drive) {
    const mix = new Float32Array(dry);
    for (const [ms, gain, cutoff] of [
      [5.3, 0.16, 6100], [11.7, -0.12, 4800], [19.1, 0.09, 3300], [32.9, 0.065, 2400]
    ]) {
      const delay = Math.round(ms * room * rate / 1000);
      const alpha = 1 - Math.exp(-tau * cutoff / rate);
      let low = 0;
      for (let i = delay; i < mix.length; i++) {
        low += alpha * (dry[i - delay] - low);
        mix[i] += gain * low;
      }
    }

    const pole = Math.exp(-tau * 24 / rate);
    const fade = Math.round(Math.min(mix.length * 0.14, rate * 0.065));
    let dc = 0, peak = 0;
    for (let i = 0; i < mix.length; i++) {
      dc += (1 - pole) * (mix[i] - dc);
      const t = min(1, (mix.length - 1 - i) / fade);
      mix[i] = (mix[i] - dc) * t * t * (3 - 2 * t);
      peak = max(peak, abs(mix[i]));
    }
    const scale = 0.7 / tanh(drive);
    for (let i = 0; i < mix.length; i++) {
      mix[i] = scale * tanh(mix[i] * drive / peak);
    }
    mix[0] = mix[mix.length - 1] = 0;
    return mix;
  }

  globalThis.synthSfx = function (id, variant, sampleRate) {
    if (!Number.isSafeInteger(variant) || variant < 0) {
      throw new RangeError('Expected a non-negative integer variant');
    }
    if (![32000, 44100, 48000].includes(sampleRate)) {
      throw new RangeError('Expected 32000, 44100 or 48000 Hz');
    }
    if (typeof id !== 'string') throw new RangeError('Unknown sound id');

    // Timing and tuning use a separate stream from the audio samples.
    let seed = 2166136261;
    const key = id + '/' + variant;
    for (let i = 0; i < key.length; i++) {
      seed = Math.imul(seed ^ key.charCodeAt(i), 16777619);
    }
    const random = randomStream(seed);
    const range = (a, b) => a + random() * (b - a);
    const pick = (a, b, c, d) => [a, b, c, d][variant % 4];
    const perMs = sampleRate / 1000;
    let dry, room, drive;

    function setup(duration, space, saturation) {
      dry = new Float32Array(Math.round(duration * perMs));
      room = space;
      drive = saturation;
    }

    // All times are in ms. Decay is the time to 1/e amplitude after the attack.
    function layer(start, gain, decay, attack, next) {
      const offset = Math.round(start * perMs);
      const rise = max(1, Math.round(attack * perMs));
      const fall = Math.exp(-1 / (decay * perMs));
      const count = min(dry.length - offset, rise + Math.ceil(8 * decay * perMs));
      for (let i = 0; i < min(rise, count); i++) {
        const t = i / rise;
        dry[offset + i] += next() * gain * t * t * (3 - 2 * t);
      }
      let env = gain;
      for (let i = rise; i < count; i++) {
        dry[offset + i] += next() * env;
        env *= fall;
      }
    }

    function mode(start, hz, gain, decay, attack = 0.18, bend = 0) {
      const step = tau * hz / sampleRate;
      const relax = Math.exp(-1 / (0.65 * decay * perMs));
      let phase = 0, shift = step * bend;
      layer(start, gain, decay, attack, () => {
        phase += step - shift;
        shift *= relax;
        return sin(phase);
      });
    }

    // Two-pole band-pass. The square-root gain compensates for bandwidth.
    function noise(start, hz, q, gain, decay, attack = 0.25) {
      // Scramble the seed so adjacent bands do not replay a shifted noise stream.
      const white = randomStream(Math.imul(random() * 4294967296, 0x9e3779b1));
      const w = tau * hz / sampleRate;
      const a = sin(w) / (2 * q);
      const b = Math.sqrt(a / (1 + a));
      const c = 2 * Math.cos(w) / (1 + a);
      const d = (a - 1) / (1 + a);
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      layer(start, gain, decay, attack, () => {
        const x = white() * 2 - 1;
        const y = b * (x - x2) + c * y1 + d * y2;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        return y;
      });
    }

    switch (id) {
      case 'shot': {
        const p = pick(1, 1.24, 0.78, 0.91) * range(0.97, 1.03);
        const tail = pick(64, 49, 88, 71);
        setup(75 + 6 * tail, tail / 38, 1.75);
        noise(0, 5700 * p, 0.65, 1.27, 5.1, 0.1);
        noise(0.4, 1710 * p, 0.8, 1.19, 16 / p);
        noise(0.7, 295 * p, 1.1, 1.11, 26 / p, 1.4);
        mode(0, 119 * p, 0.86, 31 / p, 1.3);
        mode(1.3, 176 * p, 0.48, 18, 1);
        noise(4, 540 * p, 0.62, 0.56, tail, 13);
        noise(14, 126 * p, 1.3, 0.42, tail, 21);
        const tick = pick(42, 32, 61, 48);
        noise(tick, 3420, 1.5, 0.27, 5);
        mode(tick + 1, 912 * p, 0.13, 7);
        noise(tick + 13, 1160, 0.8, 0.21, tail * 0.7, 4);
        noise(4.6, 3550 * p, 1.2, 0.78, 11, 0.45);
        break;
      }
      case 'metal': {
        const f = pick(753, 587, 915, 661) * range(0.97, 1.03);
        const ring = pick(138, 171, 97, 115);
        setup(50 + 6 * ring, 0.9, 0.72);
        noise(0, 4700, 0.7, 1.1, 6, 0.12);
        noise(0.2, 1080, 1.2, 0.8, 11);
        mode(0, 0.49 * f, 0.46, 29);
        // Two close modes beat against each other as the higher partials die.
        mode(0, f, 0.36, ring * 0.79);
        mode(0.6, 1.48 * f, 0.43, ring);
        mode(1, 1.48 * f + range(7, 15), 0.29, ring * 0.82);
        mode(0, 2.37 * f, 0.41, ring * 0.63);
        mode(0.2, 3.76 * f, 0.31, ring * 0.53);
        mode(0.4, 5.21 * f, 0.23, 36);
        mode(0, 7.83 * f, 0.24, 21);
        const drag = pick(16, 39, 9, 56);
        noise(2, f * 3.2, 3, 0.42, 24, drag);
        noise(drag, 6200, 1.6, 0.59, 12);
        mode(drag, 1.92 * f, 0.28, 53);
        mode(drag, 3.17 * f, 0.21, ring * 0.64);
        mode(drag + 0.4, 4.63 * f, 0.17, 63);
        for (let i = 0; i < 6; i++) {
          noise(range(1, drag + 16), range(3100, 7730), 4.2, 0.26, 5);
        }
        break;
      }
      case 'swing': {
        const t = pick(107, 73, 149, 93) * range(0.93, 1.07);
        const p = pick(1, 1.28, 0.76, 1.12);
        setup(3.65 * t, 0.6, 0.74);
        // Stagger overlapping gusts so that the air brightens at the pass.
        noise(0, 195 * p, 1.7, 0.96, t * 0.42, t * 0.81);
        noise(t * 0.19, 462 * p, 1.3, 0.8, t * 0.31, t * 0.78);
        noise(t * 0.55, 1250 * p, 1.5, 0.5, t * 0.21, t * 0.53);
        noise(t * 0.86, 3860 * p, 1, 0.29, t * 0.16, t * 0.25);
        noise(t, 310 * p, 1.9, 0.52, t * 0.32, t * 0.31);
        for (let i = 0; i < 8; i++) {
          noise(range(0.45, 1.32) * t, range(240, 990) * p, 2.7, 0.29, 12, 9);
        }
        break;
      }
      case 'step': {
        const toe = pick(68, 47, 94, 58) * range(0.93, 1.07);
        const f = pick(114, 139, 96, 126) * range(0.96, 1.04);
        setup(226 + toe, 0.52, 1.18);
        // A soft heel strike, weight transfer, then grit under the toe.
        noise(0, 1860, 0.9, 0.27, 11, 5);
        noise(3, f * 2, 1.2, 0.67, 17, 4);
        mode(3, f, 0.81, 21, 4);
        mode(3.7, f * 3.41, 0.26, 11, 3);
        noise(toe * 0.35, 810, 0.72, 0.28, 27, toe * 0.58);
        noise(toe, f * 1.5, 1.4, 0.75, 29, 6);
        noise(toe, 2250, 0.9, 0.27, 18, 4);
        mode(toe, f * 0.84, 0.6, 21, 4);
        for (let i = 0; i < 22; i++) {
          noise(range(3, toe + 55), range(870, 4850), 1.9, range(0.09, 0.26), range(1, 4));
        }
        noise(toe + 21, 3280, 1.2, 0.13, 24, 18);
        break;
      }
      case 'ui': {
        const stop = pick(45, 31, 63, 37) * range(0.95, 1.05);
        const f = pick(846, 1110, 628, 954) * range(0.97, 1.03);
        setup(82 + stop, 0.29, 0.86);
        noise(0, 4550, 0.8, 0.9, 1.7, 0.08);
        mode(0, f, 0.52, 5);
        mode(0, f * 2.73, 0.38, 3.7);
        mode(1.2, f * 0.43, 0.5, 11);
        noise(4, 1620, 1.8, 0.48, 2.3);
        noise(stop, 3450, 1.2, 0.82, 2.8, 0.1);
        mode(stop, f * 0.77, 0.47, 6);
        mode(stop + 0.7, f * 1.83, 0.27, 5);
        noise(stop + 3.5, 1950, 1.6, 0.33, 2.1);
        break;
      }
      case 'boom': {
        const f = pick(56, 72, 45, 63) * range(0.96, 1.04);
        const rumble = pick(264, 201, 336, 239);
        setup(150 + 5.8 * rumble, rumble / 82, 1.95);
        noise(0, 3350, 0.65, 0.95, 13, 0.65);
        noise(1, 640, 0.77, 1.1, 47, 2.2);
        mode(1, f, 1.05, 86, 6);
        mode(2, f * 1.59, 0.68, 57, 3.5);
        noise(0, f * 2.8, 1.2, 1.13, 103, 8);
        noise(13, f * 1.17, 1.25, 1.32, rumble, 34);
        noise(48, f * 3.7, 0.74, 0.47, rumble * 0.76, 47);
        for (let i = 1; i <= 4; i++) {
          const at = (i + range(-0.25, 0.25)) * rumble * 0.42;
          noise(at, range(80, 290), 1.1, 0.91 / i, rumble * 0.41, 7);
          noise(at, range(550, 2500), 0.9, 0.41 / i, 33, 1);
        }
        break;
      }
      case 'pickup': {
        const f = pick(1667, 1985, 1460, 1830) * range(0.98, 1.02);
        const bounce = pick(73, 49, 96, 62);
        setup(580 + bounce, 0.48, 0.56);
        for (let i = 0; i < 3; i++) {
          const at = [0, bounce, bounce * 1.53][i];
          const coin = f * [1, 1.26, 1.01][i];
          const level = [0.84, 1, 0.32][i];
          noise(at, 5420, 1.25, 0.62 * level, 3.5, 0.1);
          mode(at, coin, 0.52 * level, 85);
          mode(at, coin + 18, 0.24 * level, 53);
          mode(at, coin * 2.13, 0.28 * level, 42);
          mode(at, coin * 3.71, 0.19 * level, 17);
        }
        break;
      }
      case 'water': {
        const f = pick(884, 1265, 668, 1030) * range(0.95, 1.05);
        const pop = pick(26, 15, 37, 21);
        setup(222 + 2 * pop, 0.74, 0.57);
        noise(0, 2180, 0.83, 0.56, 7, 0.9);
        noise(1.5, 424, 1.6, 0.53, 16, 2.7);
        mode(1, f * 0.43, 0.4, 14, 2.3);
        // A short upward shift on the trapped bubble, followed by tiny splashes.
        mode(pop, f, 0.93, 31, 1.6, 0.14);
        noise(pop, 3640, 1.1, 0.22, 13, 3);
        mode(pop + 9, f * 1.76, 0.28, 17, 2, 0.08);
        for (let i = 0; i < 6; i++) {
          const at = pop + range(16, 128);
          noise(at, range(1980, 6500), 1.6, 0.13, 3);
          mode(at, range(1400, 3380), range(0.04, 0.13), 9, 1, 0.08);
        }
        break;
      }
      default:
        throw new RangeError('Unknown sound id: ' + id);
    }
    return finish(dry, sampleRate, room, drive);
  };
})();
