'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const source = readFileSync(require.resolve('../game-sfx-engineer/assets/synth.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(source, context, { filename: 'synth.js' });
const { synthSfx } = context;
const FloatSamples = vm.runInContext('Float32Array', context);
const ids = ['shot', 'metal', 'swing', 'step', 'ui', 'boom', 'pickup', 'water'];
const rates = [32000, 44100, 48000];

test('plain script exposes one global and is safe to inline', () => {
  assert.doesNotMatch(source, /<\/script/i);
  assert.deepEqual(Reflect.ownKeys(context), ['synthSfx']);
  assert.equal(typeof synthSfx, 'function');
});

test('invalid ids, variants and sample rates raise RangeError', () => {
  for (const id of ['unknown', 'constructor', '__proto__', '', null, 0]) {
    assert.throws(() => synthSfx(id, 0, 32000), { name: 'RangeError' });
  }
  for (const v of [-1, 0.5, NaN, Infinity, '0', undefined]) {
    assert.throws(() => synthSfx('ui', v, 32000), { name: 'RangeError' });
  }
  for (const rate of [0, 22050, 96000, '44100', undefined]) {
    assert.throws(() => synthSfx('ui', 0, rate), { name: 'RangeError' });
  }
});

function energy(samples, begin = 0, end = samples.length) {
  let sum = 0;
  for (let i = begin; i < end; i++) sum += samples[i] ** 2;
  return sum;
}

// Compare the common prefix so a different amount of trailing silence cannot pass.
function correlation(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < n; i++) dot += a[i] * b[i];
  return Math.abs(dot) / Math.sqrt(energy(a, 0, n) * energy(b, 0, n));
}

for (const id of ids) {
  test(id + ' renders four distinct, repeatable variants at all three rates', () => {
    const durations = [];
    for (const rate of rates) {
      const previous = [];
      for (let v = 0; v < 4; v++) {
        const label = [id, v, rate].join('/');
        const x = synthSfx(id, v, rate);
        assert.ok(x instanceof FloatSamples, label);
        assert.ok(x.length > 0.05 * rate && x.length < 3 * rate, label);
        durations[v] ??= x.length / rate;
        assert.ok(Math.abs(x.length / rate - durations[v]) < 1 / 32000, label);
        assert.equal(x[0], 0, label);
        assert.equal(x[x.length - 1], 0, label);
        let peak = 0, sum = 0;
        for (const sample of x) {
          peak = Math.max(peak, Math.abs(sample));
          sum += sample;
        }
        assert.ok(Number.isFinite(peak) && Math.abs(peak - 0.7) < 0.01, label);
        assert.ok(Math.abs(sum / x.length) < 0.005, label);
        assert.ok(energy(x) / x.length > 0.0001, label);
        const fade = Math.round(rate * 0.005);
        assert.ok(energy(x, x.length - fade) / fade < 0.000001, label);
        for (const other of previous) assert.ok(correlation(x, other) < 0.8, label);
        previous.push(x);
      }
      // Re-render out of order to catch accidental shared PRNG or buffer state.
      for (const v of [2, 0, 3, 1]) {
        const copy = synthSfx(id, v, rate);
        assert.notEqual(copy.buffer, previous[v].buffer);
        assert.deepEqual(copy, previous[v], [id, v, rate].join('/'));
      }
    }
  });
}

test('the gust builds up, the impact starts promptly and the boom sustains', () => {
  const rate = 32000;
  function earlyFraction(id, v, ms) {
    const x = synthSfx(id, v, rate);
    return energy(x, 0, Math.round(ms * rate / 1000)) / energy(x);
  }
  for (let v = 0; v < 4; v++) {
    assert.ok(earlyFraction('swing', v, 25) < 0.05);
    assert.ok(earlyFraction('shot', v, 25) > 0.3);
    assert.ok(earlyFraction('boom', v, 150) < 0.9);
  }
});
