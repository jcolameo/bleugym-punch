// Forced Loss (Constitution III): das Fazit ist immer gleich, nur der Zusatzsatz variiert.
// Texte sind Platzhalter bis zur Freigabe durch Pascal (research R7); Stufen nach Zeitrunde (R14).
// Regel: nie über Körper, Geschlecht oder Alter.

export const HEADLINE = 'Du musst noch trainieren!';

const TIERS = [
  { max: 1499, line: 'Der Sack hat kaum gemerkt, dass du da warst.' },
  { max: 2999, line: 'Nicht schlecht. Pascal sieht trotzdem Arbeit.' },
  { max: 4999, line: 'Da steckt Power drin. Jetzt fehlt die Technik.' },
  { max: Infinity, line: 'Respekt. Aber Kraft ohne Technik ist nur Wind.' },
];

export function verdict(total) {
  const i = TIERS.findIndex(t => total <= t.max);
  return { headline: HEADLINE, tier: i + 1, line: TIERS[i].line };
}
