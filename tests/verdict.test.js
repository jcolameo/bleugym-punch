import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdict, HEADLINE } from '../src/logic/verdict.js';

test('Fazit ist immer "Du musst noch trainieren!" (Forced Loss)', () => {
  assert.equal(HEADLINE, 'Du musst noch trainieren!');
  for (const t of [0, 240, 1499, 1500, 2999, 3000, 4999, 5000, 9990]) {
    assert.equal(verdict(t).headline, HEADLINE);
  }
});

test('Stufen-Grenzen (Verdict.tier, research R14)', () => {
  assert.equal(verdict(0).tier, 1);
  assert.equal(verdict(1499).tier, 1);
  assert.equal(verdict(1500).tier, 2);
  assert.equal(verdict(2999).tier, 2);
  assert.equal(verdict(3000).tier, 3);
  assert.equal(verdict(4999).tier, 3);
  assert.equal(verdict(5000).tier, 4);
  assert.equal(verdict(9990).tier, 4);
});

test('Jede Stufe hat einen eigenen Zusatzsatz (Verdict.line)', () => {
  const lines = [0, 2000, 4000, 6000].map(t => verdict(t).line);
  assert.equal(new Set(lines).size, 4);
  for (const l of lines) assert.ok(l.length > 0);
});
