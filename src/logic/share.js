// Teilen-Text und öffentlicher Spiellink. Rein: kein DOM, keine Zeit, kein Zufall.
// Regeln: specs/003-link-hierarchy/contracts/share.md

const ZAHLEN = new Intl.NumberFormat('de-CH');

/**
 * Text für das Teilen-Menü. Negative Werte und NaN gelten als 0.
 * @param {number} record persönlicher Rekord, wie er auf dem Ergebnis steht
 * @returns {string} z. B. "Mein Highscore bei BLEU GYM Punch: 6'305 Punkte. Schaffst du mehr?"
 */
export function shareText(record) {
  const wert = Number.isFinite(record) && record > 0 ? Math.floor(record) : 0;
  return `Mein Highscore bei BLEU GYM Punch: ${ZAHLEN.format(wert)} Punkte. Schaffst du mehr?`;
}

/**
 * Öffentlicher Spiellink ohne Quellen- und Debug-Parameter (FR-006).
 * @param {string} href aktuelle Adresse, z. B. location.href
 * @returns {string} origin + pathname, ohne search und hash
 */
export function publicUrl(href) {
  const u = new URL(href);
  return u.origin + u.pathname;
}
