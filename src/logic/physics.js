// Pendel des Boxsacks, übernommen aus prototype-ar (index.html:170–200), als reine Funktionen.
// ax/az: Auslenkung um x/z-Achse (rad), vx/vz: Winkelgeschwindigkeit (rad/s).

const K = 9.81; // g / Pendellänge (1 m)
const C = 1.3;  // Dämpfung

export const REST = Object.freeze({ ax: 0, az: 0, vx: 0, vz: 0 });

export function stepPendulum(s, dt) {
  const vx = s.vx + (-K * Math.sin(s.ax) - C * s.vx) * dt;
  const vz = s.vz + (-K * Math.sin(s.az) - C * s.vz) * dt;
  return { ax: s.ax + vx * dt, az: s.az + vz * dt, vx, vz };
}

/**
 * Treffer: (dirX, dirZ) = Schlagrichtung in Wand-Koordinaten (normiert, von der Kamera weg).
 * side = Handschuhseite, gibt einen leichten Dreh.
 */
export function applyImpulse(s, power, side, dirX, dirZ) {
  const imp = 0.8 + (3.4 * power) / 999;
  const sideSign = side === 'left' ? -1 : 1;
  return {
    ...s,
    vx: s.vx - dirZ * imp,
    vz: s.vz + dirX * imp + sideSign * 0.25 * imp,
  };
}
