// Wisch-Erkennung und Schlagkraft, ohne Zufall (research R5).

const SWIPE_MIN_PX = 60;
const TAP_MAX_PX = 25;
const REF_HEIGHT = 800; // Bezugshöhe, damit kleine und grosse Bildschirme gleich zählen
const V_MAX = 3.2;      // px/ms (bei Bezugshöhe) für die volle Kraft
const P_MIN = 80;
const P_MAX = 999;

/** dy > 0 heisst: nach oben gewischt. */
export function classifyGesture({ dx = 0, dy = 0, startX = 0, width = 1 }) {
  const side = startX < width / 2 ? 'left' : 'right';
  if (dy >= SWIPE_MIN_PX) return { type: 'swipe', side };
  if (Math.abs(dx) < TAP_MAX_PX && Math.abs(dy) < TAP_MAX_PX) return { type: 'tap', side };
  return { type: 'none', side };
}

export function punchPower({ dy = 0, dtMs = 0, height = REF_HEIGHT }) {
  const dyNorm = (Math.max(0, dy) * REF_HEIGHT) / Math.max(1, height);
  const v = dyNorm / Math.max(dtMs, 16);
  const k = Math.min(1, Math.max(0, v / V_MAX));
  return Math.round(P_MIN + k * (P_MAX - P_MIN));
}

export function bucket(power) {
  if (power < 250) return '0-249';
  if (power < 500) return '250-499';
  if (power < 750) return '500-749';
  return '750-999';
}
