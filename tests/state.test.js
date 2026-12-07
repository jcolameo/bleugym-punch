// Zustandsmaschine: specs/001-punch-journey-mvp/data-model.md → Game State
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialState, reduce, timeLeft } from '../src/logic/state.js';
import { MARKER_GRACE_MS, NO_MARKER_TIMEOUT_MS, ROUND_MS, MAX_PUNCHES } from '../src/config.js';

const session = { src: 'test', inAppBrowser: false, record: 0 };
const run = (s, ...events) => events.reduce(reduce, s);

// Bis "ready" mit sichtbarem Marker bei t=1000
function readyAt(now = 1000, sess = session) {
  return run(initialState(sess),
    { type: 'START' },
    { type: 'CAMERA_READY', now: 0 },
    { type: 'MARKER_FOUND', now });
}

function punch(s, power, now, side = 'right') {
  return run(s, { type: 'SWIPE', power, side, now }, { type: 'IMPACT', now: now + 110 });
}

// n Schläge im Abstand von 300 ms ab t
function punches(s, list, t = 1100) {
  list.forEach((p, i) => { s = punch(s, p, t + i * 300); });
  return s;
}

test('Startzustand ist intro mit leerer Runde und Rekord aus der Session', () => {
  const s = initialState({ ...session, record: 4200 });
  assert.equal(s.phase, 'intro');
  assert.deepEqual(s.round, { punches: [], total: 0, best: 0, startedAt: null, newRecord: false });
  assert.equal(s.session.src, 'test');
  assert.equal(s.session.record, 4200);
  assert.equal(s.session.hintShown, false);
});

test('START → loading, CAMERA_READY → searching, MARKER_FOUND → ready', () => {
  let s = reduce(initialState(session), { type: 'START' });
  assert.equal(s.phase, 'loading');
  s = reduce(s, { type: 'CAMERA_READY', now: 500 });
  assert.equal(s.phase, 'searching');
  assert.equal(s.searchingSince, 500);
  s = reduce(s, { type: 'MARKER_FOUND', now: 800 });
  assert.equal(s.phase, 'ready');
  assert.equal(s.markerVisible, true);
  assert.equal(s.markerLastSeenAt, 800);
});

test('START ohne WebGL → error(no_webgl)', () => {
  const s = reduce(initialState(session), { type: 'START', webgl: false });
  assert.equal(s.phase, 'error');
  assert.equal(s.error, 'no_webgl');
});

test('CAMERA_ERROR in loading → error mit Art', () => {
  const s = run(initialState(session), { type: 'START' }, { type: 'CAMERA_ERROR', kind: 'camera_denied' });
  assert.equal(s.phase, 'error');
  assert.equal(s.error, 'camera_denied');
});

test('SWIPE in ready → punching; zweiter SWIPE während punching wird ignoriert', () => {
  let s = run(readyAt(), { type: 'SWIPE', power: 500, side: 'left', now: 1100 });
  assert.equal(s.phase, 'punching');
  assert.deepEqual(s.pendingPunch, { power: 500, side: 'left' });
  const again = reduce(s, { type: 'SWIPE', power: 999, side: 'right', now: 1120 });
  assert.equal(again, s);
});

test('Erster akzeptierter Wisch startet die Runde (Round.startedAt), spätere nicht neu', () => {
  let s = readyAt();
  assert.equal(s.round.startedAt, null);
  s = punch(s, 300, 1100);
  assert.equal(s.round.startedAt, 1100);
  s = punch(s, 300, 1500);
  assert.equal(s.round.startedAt, 1100);
});

test('Gezählter Schlag: Punch.n, Round.total, Round.best, hintShown', () => {
  let s = punches(readyAt(), [300, 700, 400]);
  assert.equal(s.phase, 'ready');
  assert.deepEqual(s.round.punches.map(p => p.n), [1, 2, 3]);
  assert.deepEqual(s.round.punches[0], { n: 1, side: 'right', power: 300 });
  assert.equal(s.round.total, 1400);
  assert.equal(s.round.best, 700);
  assert.equal(s.session.hintShown, true);
});

test(`Nach ${MAX_PUNCHES} Schlägen → result, auch wenn noch Zeit ist`, () => {
  const list = Array(MAX_PUNCHES).fill(100);
  let s = punches(readyAt(), list.slice(0, -1));
  assert.equal(s.phase, 'ready');
  s = punches(s, [100], 1100 + (MAX_PUNCHES - 1) * 300);
  assert.equal(s.phase, 'result');
  assert.equal(s.round.punches.length, MAX_PUNCHES);
});

test('Nach ROUND_MS beendet TICK die Runde (ready)', () => {
  let s = punches(readyAt(), [300, 300]);
  assert.equal(reduce(s, { type: 'TICK', now: 1100 + ROUND_MS - 1 }).phase, 'ready');
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.phase, 'result');
  assert.equal(s.round.total, 600);
});

test('Nach ROUND_MS beendet TICK die Runde auch während Marker-Suche', () => {
  let s = punches(readyAt(), [300]);
  s = run(s, { type: 'MARKER_LOST', now: 1500 }, { type: 'TICK', now: 1500 + MARKER_GRACE_MS + 1 });
  assert.equal(s.phase, 'searching');
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.phase, 'result');
});

test('Ein Schlag, dessen Treffer nach Ablauf kommt, zählt noch und beendet die Runde', () => {
  let s = punches(readyAt(), [300]);
  const late = 1100 + ROUND_MS - 50;
  s = run(s, { type: 'MARKER_FOUND', now: late }, { type: 'SWIPE', power: 500, side: 'left', now: late });
  s = reduce(s, { type: 'IMPACT', now: late + 110 });
  assert.equal(s.phase, 'result');
  assert.equal(s.round.total, 800);
});

test('timeLeft: volle Zeit vor Start, läuft ab, nie negativ', () => {
  let s = readyAt();
  assert.equal(timeLeft(s, 99999), ROUND_MS);
  s = punch(s, 300, 1100);
  assert.equal(timeLeft(s, 1100 + 4000), ROUND_MS - 4000);
  assert.equal(timeLeft(s, 1100 + ROUND_MS + 500), 0);
});

test('In result werden SWIPE und IMPACT ignoriert', () => {
  let s = punches(readyAt(), [100]);
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.phase, 'result');
  assert.equal(reduce(s, { type: 'SWIPE', power: 900, side: 'left', now: 99999 }), s);
  assert.equal(reduce(s, { type: 'IMPACT', now: 99999 }), s);
});

test('Neuer Rekord: newRecord + session.record aktualisiert (Round.newRecord, Session.record)', () => {
  let s = punches(readyAt(1000, { ...session, record: 500 }), [300, 400]);
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.round.newRecord, true);
  assert.equal(s.session.record, 700);
});

test('Kein neuer Rekord: newRecord false, Rekord bleibt', () => {
  let s = punches(readyAt(1000, { ...session, record: 5000 }), [300, 400]);
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.round.newRecord, false);
  assert.equal(s.session.record, 5000);
});

test('Gleichstand mit Rekord ist kein neuer Rekord', () => {
  let s = punches(readyAt(1000, { ...session, record: 700 }), [300, 400]);
  s = reduce(s, { type: 'TICK', now: 1100 + ROUND_MS });
  assert.equal(s.round.newRecord, false);
});

test('Schlag zählt, wenn Marker innerhalb der Grace-Zeit verloren ging', () => {
  let s = readyAt(1000);
  s = run(s, { type: 'SWIPE', power: 600, side: 'right', now: 1050 }, { type: 'MARKER_LOST', now: 1100 });
  s = reduce(s, { type: 'IMPACT', now: 1100 + MARKER_GRACE_MS });
  assert.equal(s.round.punches.length, 1);
});

test('Schlag zählt nicht, wenn Marker länger als Grace-Zeit weg ist; kein Versuch verbraucht', () => {
  let s = readyAt(1000);
  s = run(s, { type: 'SWIPE', power: 600, side: 'right', now: 1050 }, { type: 'MARKER_LOST', now: 1060 });
  s = reduce(s, { type: 'IMPACT', now: 1060 + MARKER_GRACE_MS + 1 });
  assert.equal(s.round.punches.length, 0);
  assert.equal(s.phase, 'ready');
  assert.equal(s.notice, 'aim');
});

test('SWIPE ohne kürzlich gesehenen Marker → Hinweis, kein Schlag, Runde startet nicht', () => {
  let s = run(readyAt(1000), { type: 'MARKER_LOST', now: 1000 });
  s = reduce(s, { type: 'SWIPE', power: 600, side: 'right', now: 1000 + MARKER_GRACE_MS + 50 });
  assert.equal(s.phase, 'ready');
  assert.equal(s.notice, 'aim');
  assert.equal(s.round.startedAt, null);
});

test('TAP in ready → Hinweis "swipe", sonst keine Änderung', () => {
  const s = reduce(readyAt(), { type: 'TAP' });
  assert.equal(s.phase, 'ready');
  assert.equal(s.notice, 'swipe');
  assert.equal(s.round.punches.length, 0);
});

test('TICK: ready ohne Marker über Grace-Zeit → searching', () => {
  let s = run(readyAt(1000), { type: 'MARKER_LOST', now: 1000 });
  s = reduce(s, { type: 'TICK', now: 1000 + MARKER_GRACE_MS + 1 });
  assert.equal(s.phase, 'searching');
  assert.equal(s.searchingSince, 1000 + MARKER_GRACE_MS + 1);
});

test('TICK: searching nach Timeout → error(no_marker), wenn keine Runde läuft', () => {
  let s = run(initialState(session), { type: 'START' }, { type: 'CAMERA_READY', now: 0 });
  assert.equal(reduce(s, { type: 'TICK', now: NO_MARKER_TIMEOUT_MS - 1 }).phase, 'searching');
  s = reduce(s, { type: 'TICK', now: NO_MARKER_TIMEOUT_MS });
  assert.equal(s.phase, 'error');
  assert.equal(s.error, 'no_marker');
});

test('REPLAY: neue Runde, Rekord bleibt, ready wenn Marker sichtbar', () => {
  let s = punches(readyAt(), [200, 200]);
  s = run(s, { type: 'TICK', now: 1100 + ROUND_MS }, { type: 'REPLAY', now: 20000 });
  assert.equal(s.phase, 'ready');
  assert.deepEqual(s.round, { punches: [], total: 0, best: 0, startedAt: null, newRecord: false });
  assert.equal(s.session.record, 400);
});

test('REPLAY ohne sichtbaren Marker → searching', () => {
  let s = punches(readyAt(), [200]);
  s = run(s, { type: 'MARKER_LOST', now: 1500 }, { type: 'TICK', now: 1100 + ROUND_MS }, { type: 'REPLAY', now: 30000 });
  assert.equal(s.phase, 'searching');
  assert.equal(s.searchingSince, 30000);
});

test('Unbekannte oder unpassende Events ändern den Zustand nicht', () => {
  const s = initialState(session);
  assert.equal(reduce(s, { type: 'SWIPE', power: 1, side: 'left', now: 1 }), s);
  assert.equal(reduce(s, { type: 'IMPACT', now: 1 }), s);
  assert.equal(reduce(s, { type: 'REPLAY', now: 1 }), s);
  assert.equal(reduce(s, { type: 'NONSENSE' }), s);
});

// ---------- Fehlerfälle und Linkseite (User Story 2) ----------

const started = () => run(initialState(session), { type: 'START' });

for (const kind of ['camera_denied', 'camera_failed', 'camera_unavailable']) {
  test(`CAMERA_ERROR(${kind}) aus loading → error mit Art`, () => {
    const s = reduce(started(), { type: 'CAMERA_ERROR', kind });
    assert.equal(s.phase, 'error');
    assert.equal(s.error, kind);
  });
}

test('CAMERA_ERROR während der Suche oder im Spiel → error', () => {
  const searching = run(started(), { type: 'CAMERA_READY', now: 0 });
  assert.equal(reduce(searching, { type: 'CAMERA_ERROR', kind: 'camera_failed' }).phase, 'error');
  assert.equal(reduce(readyAt(), { type: 'CAMERA_ERROR', kind: 'camera_failed' }).phase, 'error');
});

for (const kind of ['camera_denied', 'camera_failed', 'camera_unavailable', 'no_webgl', 'no_marker']) {
  test(`error(${kind}) → SHOW_LINKS → links, Fehlerart bleibt erhalten`, () => {
    const e = { ...reduce(started(), { type: 'CAMERA_ERROR', kind }), error: kind, phase: 'error' };
    const s = reduce(e, { type: 'SHOW_LINKS' });
    assert.equal(s.phase, 'links');
    assert.equal(s.error, kind);
  });
}

test('Linkseite ist von jedem Fehler mit genau einem Tipp erreichbar (FR-018: max. 2)', () => {
  const e = reduce(started(), { type: 'CAMERA_ERROR', kind: 'camera_denied' });
  assert.equal(reduce(e, { type: 'SHOW_LINKS' }).phase, 'links');
});

test('RETRY nach no_marker → wieder searching mit neuem Timeout, kein Neuladen', () => {
  let s = run(started(), { type: 'CAMERA_READY', now: 0 }, { type: 'TICK', now: NO_MARKER_TIMEOUT_MS });
  assert.equal(s.error, 'no_marker');
  s = reduce(s, { type: 'RETRY', now: 20000 });
  assert.equal(s.phase, 'searching');
  assert.equal(s.searchingSince, 20000);
  assert.equal(s.error, null);
  assert.ok(!s.reload);
});

test('RETRY nach no_marker aus der Linkseite → searching', () => {
  let s = run(started(), { type: 'CAMERA_READY', now: 0 }, { type: 'TICK', now: NO_MARKER_TIMEOUT_MS }, { type: 'SHOW_LINKS' });
  s = reduce(s, { type: 'RETRY', now: 30000 });
  assert.equal(s.phase, 'searching');
});

for (const kind of ['camera_denied', 'camera_failed', 'camera_unavailable', 'no_webgl']) {
  test(`RETRY nach ${kind} (auch aus der Linkseite) → Neuladen`, () => {
    const e = reduce(started(), { type: 'CAMERA_ERROR', kind });
    assert.equal(reduce(e, { type: 'RETRY', now: 1 }).reload, true);
    assert.equal(reduce(reduce(e, { type: 'SHOW_LINKS' }), { type: 'RETRY', now: 1 }).reload, true);
  });
}

test('Im Fehlerzustand werden Spiel-Events ignoriert', () => {
  const e = reduce(started(), { type: 'CAMERA_ERROR', kind: 'camera_denied' });
  for (const ev of [{ type: 'SWIPE', power: 500, side: 'left', now: 1 }, { type: 'IMPACT', now: 1 }, { type: 'TAP' }, { type: 'TICK', now: 99999 }, { type: 'REPLAY', now: 1 }]) {
    assert.equal(reduce(e, ev), e, ev.type);
  }
});

test('Kein no_marker-Timeout, solange eine Runde läuft (Runde endet regulär)', () => {
  let s = punch(readyAt(1000), 300, 1100);
  s = run(s, { type: 'MARKER_LOST', now: 1300 }, { type: 'TICK', now: 1300 + MARKER_GRACE_MS + 1 });
  assert.equal(s.phase, 'searching');
  s = reduce(s, { type: 'TICK', now: 1300 + MARKER_GRACE_MS + 1 + NO_MARKER_TIMEOUT_MS - 2000 });
  assert.notEqual(s.phase, 'error');
});
