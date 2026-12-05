// Spielablauf als reine Zustandsmaschine.
// Vertrag: specs/001-punch-journey-mvp/data-model.md → Game State
// Keine DOM-/Zeit-Zugriffe: Zeit kommt immer als `now` im Event.

import { ROUND_MS, MAX_PUNCHES, MARKER_GRACE_MS, NO_MARKER_TIMEOUT_MS } from '../config.js';

const EMPTY_ROUND = Object.freeze({ punches: [], total: 0, best: 0, startedAt: null, newRecord: false });

export function initialState({ src = 'direkt', inAppBrowser = false, record = 0 } = {}) {
  return {
    phase: 'intro',
    error: null,
    session: { src, inAppBrowser, record, hintShown: false },
    round: EMPTY_ROUND,
    markerVisible: false,
    markerLastSeenAt: -Infinity,
    searchingSince: 0,
    pendingPunch: null,
    lastPunch: null,
    notice: null,
  };
}

const markerRecent = (s, now) => s.markerVisible || now - s.markerLastSeenAt <= MARKER_GRACE_MS;

const toError = (s, kind) => ({ ...s, phase: 'error', error: kind, pendingPunch: null, notice: null });

const toSearching = (s, now) => ({ ...s, phase: 'searching', searchingSince: now, notice: null });

const roundOver = (s, now) => s.round.startedAt !== null && now - s.round.startedAt >= ROUND_MS;

/** Restzeit der Runde in ms (volle Zeit, solange sie nicht gestartet ist). */
export function timeLeft(s, now) {
  if (s.round.startedAt === null) return ROUND_MS;
  return Math.max(0, ROUND_MS - (now - s.round.startedAt));
}

function finish(s) {
  const newRecord = s.round.total > s.session.record;
  return {
    ...s,
    phase: 'result',
    pendingPunch: null,
    notice: null,
    round: { ...s.round, newRecord },
    session: { ...s.session, record: Math.max(s.session.record, s.round.total) },
  };
}

export function reduce(s, e) {
  switch (e.type) {
    // --- Marker: aktualisiert immer die Sichtbarkeit, wechselt nur aus searching die Phase ---
    case 'MARKER_FOUND': {
      const next = { ...s, markerVisible: true, markerLastSeenAt: e.now };
      return s.phase === 'searching' ? { ...next, phase: 'ready', notice: null } : next;
    }
    case 'MARKER_LOST':
      return s.markerVisible ? { ...s, markerVisible: false, markerLastSeenAt: e.now } : s;
  }

  switch (s.phase) {
    case 'intro':
      if (e.type === 'START') return e.webgl === false ? toError(s, 'no_webgl') : { ...s, phase: 'loading' };
      if (e.type === 'CAMERA_ERROR') return toError(s, e.kind);
      return s;

    case 'loading':
      if (e.type === 'CAMERA_READY') return toSearching(s, e.now);
      if (e.type === 'CAMERA_ERROR') return toError(s, e.kind);
      return s;

    case 'searching':
      if (e.type === 'TICK' && roundOver(s, e.now)) return finish(s);
      if (e.type === 'TICK' && s.round.startedAt === null && e.now - s.searchingSince >= NO_MARKER_TIMEOUT_MS) {
        return toError(s, 'no_marker');
      }
      if (e.type === 'CAMERA_ERROR') return toError(s, e.kind);
      if (e.type === 'SWIPE' || e.type === 'TAP') return { ...s, notice: 'aim' };
      return s;

    case 'ready':
      if (e.type === 'TICK') {
        if (roundOver(s, e.now)) return finish(s);
        return !s.markerVisible && e.now - s.markerLastSeenAt > MARKER_GRACE_MS ? toSearching(s, e.now) : s;
      }
      if (e.type === 'TAP') return { ...s, notice: 'swipe' };
      if (e.type === 'SWIPE') {
        if (!markerRecent(s, e.now)) return { ...s, notice: 'aim' };
        const round = s.round.startedAt === null ? { ...s.round, startedAt: e.now } : s.round;
        return { ...s, round, phase: 'punching', pendingPunch: { power: e.power, side: e.side }, notice: null };
      }
      if (e.type === 'CAMERA_ERROR') return toError(s, e.kind);
      return s;

    case 'punching': {
      if (e.type !== 'IMPACT') return s;
      if (!markerRecent(s, e.now)) {
        // Marker zu lange weg: Versuch wird nicht verbraucht
        const missed = { ...s, phase: 'ready', pendingPunch: null, notice: 'aim' };
        return roundOver(s, e.now) ? finish(missed) : missed;
      }
      const n = s.round.punches.length + 1;
      const punch = { n, side: s.pendingPunch.side, power: s.pendingPunch.power };
      const round = {
        ...s.round,
        punches: [...s.round.punches, punch],
        total: s.round.total + punch.power,
        best: Math.max(s.round.best, punch.power),
      };
      const session = { ...s.session, hintShown: true };
      const next = { ...s, round, session, phase: 'ready', pendingPunch: null, lastPunch: punch, notice: null };
      // Ein Treffer kurz nach Ablauf zählt noch (fair), beendet dann aber die Runde
      return n >= MAX_PUNCHES || roundOver(next, e.now) ? finish(next) : next;
    }

    case 'result':
      if (e.type !== 'REPLAY') return s;
      return {
        ...s,
        round: EMPTY_ROUND,
        lastPunch: null,
        notice: null,
        ...(s.markerVisible ? { phase: 'ready' } : { phase: 'searching', searchingSince: e.now }),
      };

    case 'error':
      if (e.type === 'SHOW_LINKS') return { ...s, phase: 'links' };
      if (e.type === 'RETRY') return retry(s, e);
      return s;

    case 'links':
      if (e.type === 'RETRY') return retry(s, e);
      return s;

    default:
      return s;
  }
}

// Kein Marker: weitersuchen. Kamera-/WebGL-Fehler: zurück zum Start (main.js lädt die Seite neu).
function retry(s, e) {
  if (s.error === 'no_marker') return { ...toSearching(s, e.now), error: null };
  return { ...s, phase: 'intro', error: null, reload: true };
}
