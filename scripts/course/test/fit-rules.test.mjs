import assert from 'node:assert/strict';
import test from 'node:test';

import { fitFor, scaleStyle } from '../../../src/lib/fit-rules.ts';

test('an ordinary phone is drawn at full size', () => {
  for (const [w, h, bars] of [[393, 852, 93], [390, 844, 81], [412, 915, 72], [384, 832, 78], [360, 820, 52], [800, 1333, 48]])
    assert.deepEqual(fitFor(w, h, bars), { scale: 1, tight: false }, `${w}x${h}`);
});

test('a Samsung with the screen zoom up is scaled and cut tight', () => {
  const fit = fitFor(320, 693.33, 76);
  assert.ok(Math.abs(fit.scale - 320 / 360) < 1e-9);
  assert.equal(fit.tight, true);
});

test('a short phone keeps its size and takes the tight cut', () => {
  for (const [w, h, bars] of [[360, 800, 76], [360, 780, 76], [375, 667, 20], [375, 812, 84]])
    assert.deepEqual(fitFor(w, h, bars), { scale: 1, tight: true }, `${w}x${h}`);
});

test('lying down or with no screen at all, it still makes sense', () => {
  assert.deepEqual(fitFor(1333, 800, 48), { scale: 1, tight: false });
  assert.deepEqual(fitFor(0, 0, 0), { scale: 1, tight: false });
  assert.equal(fitFor(240, 800, 0).scale, 0.88);
});

test('only lengths shrink', () => {
  const style = { fontSize: 20, padding: 10, marginTop: -4, gap: 6, borderTopLeftRadius: 8, width: '82%', flex: 1, borderWidth: 2, opacity: 0.5, zIndex: 2, aspectRatio: 1.25, top: '50%' };
  assert.deepEqual(scaleStyle(style, 0.5), { ...style, fontSize: 10, padding: 5, marginTop: -2, gap: 3, borderTopLeftRadius: 4 });
  assert.equal(scaleStyle(style, 1), style);
});
