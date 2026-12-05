// Pointer-Events → Gesten (SWIPE / TAP). Aus prototype-ar index.html:247–254, ohne Zufall.
// Ein Wisch löst aus, sobald er 60 px nach oben erreicht (fühlt sich direkter an als beim Loslassen).

import { classifyGesture, punchPower } from '../logic/score.js';

const isUI = target => !!target.closest('button, a, .screen');

/** onGesture({type:'swipe'|'tap', side, power?}); isActive() steuert, ob Eingaben zählen. */
export function attachInput({ onGesture, isActive }) {
  const touches = new Map();

  const measure = (s, e) => ({
    dx: e.clientX - s.x,
    dy: s.y - e.clientY, // nach oben positiv
    dtMs: performance.now() - s.t,
    startX: s.x,
    width: innerWidth,
  });

  addEventListener('pointerdown', e => {
    if (!isActive() || isUI(e.target)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), fired: false });
  });

  addEventListener('pointermove', e => {
    const s = touches.get(e.pointerId);
    if (!s || s.fired) return;
    const m = measure(s, e);
    const g = classifyGesture(m);
    if (g.type === 'swipe') {
      s.fired = true;
      onGesture({ type: 'swipe', side: g.side, power: punchPower({ dy: m.dy, dtMs: m.dtMs, height: innerHeight }) });
    }
  });

  const end = e => {
    const s = touches.get(e.pointerId);
    touches.delete(e.pointerId);
    if (!s || s.fired || !isActive()) return;
    const m = measure(s, e);
    const g = classifyGesture(m);
    if (g.type === 'swipe') {
      onGesture({ type: 'swipe', side: g.side, power: punchPower({ dy: m.dy, dtMs: m.dtMs, height: innerHeight }) });
    } else if (g.type === 'tap') {
      onGesture({ type: 'tap', side: g.side });
    }
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', e => touches.delete(e.pointerId));
}
