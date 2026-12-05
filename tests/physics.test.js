import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REST, stepPendulum, applyImpulse } from '../src/logic/physics.js';

const steps = (s, n, dt = 1 / 60) => { for (let i = 0; i < n; i++) s = stepPendulum(s, dt); return s; };
const energy = s => Math.abs(s.ax) + Math.abs(s.az) + Math.abs(s.vx) + Math.abs(s.vz);

test('Ruhelage bleibt in Ruhe', () => {
  assert.deepEqual(steps(REST, 120), REST);
});

test('Schwung klingt durch Dämpfung ab', () => {
  const hit = applyImpulse(REST, 999, 'right', 0, 1);
  const after1s = steps(hit, 60);
  const after6s = steps(hit, 360);
  assert.ok(energy(after6s) < energy(after1s) * 0.2);
});

test('Stärkerer Schlag gibt mehr Schwung', () => {
  const weak = applyImpulse(REST, 100, 'left', 0, 1);
  const strong = applyImpulse(REST, 900, 'left', 0, 1);
  assert.ok(energy(strong) > energy(weak));
});

test('dt = 0 erzeugt keine NaN und ändert nichts', () => {
  const s = applyImpulse(REST, 500, 'right', 0, 1);
  const n = stepPendulum(s, 0);
  assert.deepEqual(n, s);
  for (const v of Object.values(n)) assert.ok(Number.isFinite(v));
});

test('Funktionen verändern den Eingabezustand nicht', () => {
  const s = { ...REST };
  applyImpulse(s, 500, 'left', 0, 1);
  stepPendulum(s, 0.016);
  assert.deepEqual(s, REST);
});
