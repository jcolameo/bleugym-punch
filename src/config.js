// Zentrale Konfiguration. Links: specs/003-link-hierarchy/contracts/link-hierarchy.md
// Reihenfolge im Array = sichtbare Reihenfolge = DOM- und Fokusreihenfolge (FR-001, FR-005).

export const LINKS = Object.freeze([
  { label: 'Gratis Probetraining', url: 'https://www.bleugym.ch/probetraining', target: 'probetraining', primary: true },
  { label: 'Shop', url: 'https://www.bleugym.ch/category/all-products', target: 'shop' },
  { label: 'Webseite', url: 'https://www.bleugym.ch/', target: 'website' },
  { label: 'Folge uns auf Instagram', url: 'https://www.instagram.com/bleu_gym/', target: 'instagram' },
]);

// null = Ereignisse nur in der Konsole (research R10)
export const ANALYTICS_ENDPOINT = null;

// Zeitrunde: startet mit dem ersten Wisch, endet nach ROUND_MS oder MAX_PUNCHES (research R14)
export const ROUND_MS = 15000;
export const MAX_PUNCHES = 10;
// Persönlicher Rekord, nur auf dem Gerät (nie gesendet)
export const RECORD_KEY = 'bleugym-punch:record';
export const MARKER_GRACE_MS = 1000;
export const NO_MARKER_TIMEOUT_MS = 15000;
