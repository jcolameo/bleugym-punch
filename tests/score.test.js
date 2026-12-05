import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyGesture, punchPower, bucket } from '../src/logic/score.js';

const W = 400, H = 800;

test('Kurze Berührung ist ein Tipp', () => {
  assert.equal(classifyGesture({ dx: 3, dy: 5, dtMs: 80, startX: 100, width: W }).type, 'tap');
});

test('Wisch nach oben ab 60 px ist ein Schlag', () => {
  assert.equal(classifyGesture({ dx: 0, dy: 59, dtMs: 80, startX: 100, width: W }).type, 'none');
  assert.equal(classifyGesture({ dx: 0, dy: 60, dtMs: 80, startX: 100, width: W }).type, 'swipe');
});

test('Wisch nach unten ist kein Schlag', () => {
  assert.equal(classifyGesture({ dx: 0, dy: -120, dtMs: 80, startX: 100, width: W }).type, 'none');
});

test('Seite aus Startpunkt (Punch.side)', () => {
  assert.equal(classifyGesture({ dx: 0, dy: 80, dtMs: 50, startX: 199, width: W }).side, 'left');
  assert.equal(classifyGesture({ dx: 0, dy: 80, dtMs: 50, startX: 200, width: W }).side, 'right');
});

test('punchPower ist deterministisch (gleiche Eingabe → gleicher Wert)', () => {
  const a = punchPower({ dy: 90, dtMs: 60, height: H });
  for (let i = 0; i < 20; i++) assert.equal(punchPower({ dy: 90, dtMs: 60, height: H }), a);
});

test('punchPower bleibt in 80..999 (Punch.power)', () => {
  const slow = punchPower({ dy: 60, dtMs: 5000, height: H });
  assert.ok(slow >= 80 && slow < 100, `sehr langsam → knapp über Minimum (${slow})`);
  assert.equal(punchPower({ dy: 400, dtMs: 1, height: H }), 999);
  assert.equal(punchPower({ dy: 0, dtMs: 0, height: H }), 80);
});

test('Schneller wischen ergibt mehr Punkte', () => {
  const slow = punchPower({ dy: 80, dtMs: 200, height: H });
  const fast = punchPower({ dy: 80, dtMs: 40, height: H });
  assert.ok(fast > slow, `${fast} > ${slow}`);
});

test('Gleiche relative Bewegung ergibt auf grossem und kleinem Bildschirm gleiche Punkte', () => {
  assert.equal(punchPower({ dy: 60, dtMs: 50, height: 600 }), punchPower({ dy: 80, dtMs: 50, height: 800 }));
});

test('bucket-Grenzen aus contracts/events.md', () => {
  assert.equal(bucket(80), '0-249');
  assert.equal(bucket(249), '0-249');
  assert.equal(bucket(250), '250-499');
  assert.equal(bucket(500), '500-749');
  assert.equal(bucket(749), '500-749');
  assert.equal(bucket(999), '750-999');
});
