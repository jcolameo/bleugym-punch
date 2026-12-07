// Umgebung aus URL und User-Agent (rein, testbar).

const SRC_RE = /^[a-z0-9_-]{1,32}$/;

export function parseSrc(search) {
  const raw = new URLSearchParams(search).get('src');
  const v = (raw || '').trim().toLowerCase();
  return SRC_RE.test(v) ? v : 'direkt';
}

// In-App-Browser (Instagram, Facebook, TikTok, Line, Snapchat, LinkedIn, Android-WebView "wv"):
// dort ist die Kamera oft gesperrt. Google-App (GSA), Chrome iOS (CriOS) u. a. gelten als normale Browser.
const IN_APP_RE = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|\bLine\/|Snapchat|LinkedInApp|; wv\)/i;

export function isInAppBrowser(ua = '') {
  return IN_APP_RE.test(ua || '');
}

export function deviceType(ua = '') {
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'other';
}
