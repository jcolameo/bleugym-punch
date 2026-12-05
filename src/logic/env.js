// Umgebung aus URL und User-Agent (rein, testbar).

const SRC_RE = /^[a-z0-9_-]{1,32}$/;

export function parseSrc(search) {
  const raw = new URLSearchParams(search).get('src');
  const v = (raw || '').trim().toLowerCase();
  return SRC_RE.test(v) ? v : 'direkt';
}

export function deviceType(ua = '') {
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'other';
}
