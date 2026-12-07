// Zeigt den Zustand an: genau ein Screen oder das HUD pro Phase (data-model.md → Game State).

import { LINKS, MAX_PUNCHES } from '../config.js';
import { verdict } from '../logic/verdict.js';

const $ = id => document.getElementById(id);

const SCREEN_OF = { intro: 'start', loading: 'loading', result: 'result', error: 'error', links: 'links' };
const AR_PHASES = new Set(['searching', 'ready', 'punching']);

const NOTICES = {
  aim: 'Marker anvisieren',
  swipe: 'Nach oben wischen',
};

// Texte je Gerät (ios/android/other); nie technische Fehlernamen zeigen (FR-019)
const DENIED = {
  ios: 'Tippe in Safari links in der Adressleiste auf das Seiten-Symbol (aA) → Website-Einstellungen → Kamera → „Erlauben". '
    + 'Oder: Einstellungen → Apps → Safari → Kamera → „Fragen". Danach „Nochmal versuchen".',
  android: 'Tippe in Chrome links in der Adressleiste auf das Symbol → Berechtigungen → Kamera → „Zulassen". Danach „Nochmal versuchen".',
  other: 'Erlaube den Kamerazugriff für diese Seite in den Browser-Einstellungen. Danach „Nochmal versuchen".',
};

const ERRORS = {
  camera_denied: {
    title: 'Kamera blockiert',
    text: d => DENIED[d] || DENIED.other,
  },
  camera_failed: {
    title: 'Kamera startet nicht',
    text: 'Schliesse andere Apps, die die Kamera nutzen, und versuch es nochmal.',
    inApp: 'Du bist in einer App (z. B. Instagram) – dort ist die Kamera oft gesperrt. Öffne den Link im Browser: ⋯ → Im Browser öffnen.',
  },
  camera_unavailable: {
    title: 'Keine Kamera verfügbar',
    text: 'Öffne den Link in Safari (iPhone) oder Chrome (Android).',
    inApp: 'Du bist in einer App (z. B. Instagram). Öffne den Link im Browser: ⋯ → Im Browser öffnen.',
  },
  no_webgl: {
    title: 'Kein 3D möglich',
    text: 'Dein Browser kann die 3D-Ansicht nicht zeigen. Probier es in Safari oder Chrome.',
  },
  no_marker: {
    title: 'Kein Marker gefunden',
    text: 'Halte das Handy 30–80 cm vor den Marker, sorg für gutes Licht und zeig den ganzen Marker inklusive schwarzem Rand.',
  },
};

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createScreens({ onLinkClick, device = 'other' }) {
  // Links an genau einer Stelle definiert (config.js), hier in beide Listen gerendert
  for (const nav of document.querySelectorAll('.links')) {
    const from = nav.closest('section').id === 'result' ? 'result' : 'links';
    for (const l of LINKS) {
      const a = document.createElement('a');
      // Genau ein primärer Link (Probetraining), alle anderen im gleichen Sekundärstil (FR-002)
      a.className = l.primary ? 'btn btn-primary' : 'btn btn-link';
      a.href = l.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = l.label;
      a.addEventListener('click', () => onLinkClick?.(l.target, from));
      nav.appendChild(a);
    }
  }

  let noticeTimer = 0;

  function showNotice(key) {
    const el = $('notice');
    el.textContent = NOTICES[key] || '';
    el.classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.classList.remove('show'), 900);
  }

  function render(s, prev) {
    // Screens
    const active = SCREEN_OF[s.phase] || null;
    for (const id of Object.values(SCREEN_OF)) $(id).hidden = id !== active;

    // In-App-Hinweis auf dem Startscreen (weitermachen bleibt möglich)
    $('inapp').hidden = !(s.phase === 'intro' && s.session.inAppBrowser);

    // HUD
    const ar = AR_PHASES.has(s.phase);
    $('top').hidden = !ar;
    $('status').hidden = s.phase !== 'searching';
    $('hint').hidden = !(ar && s.phase !== 'searching' && !s.session.hintShown);
    $('counter').textContent = `${s.round.punches.length}/${MAX_PUNCHES}`;

    if (s.phase === 'result' && prev?.phase !== 'result') {
      const v = verdict(s.round.total);
      $('r-score').textContent = s.round.total;
      $('r-headline').textContent = v.headline;
      $('r-line').textContent = v.line;
      $('r-best').textContent = s.round.best;
      $('r-record').textContent = s.session.record;
      $('r-new').hidden = !s.round.newRecord;
      // Teilen-Aktion bei jedem neuen Ergebnis zurücksetzen (Text, Bestätigung, Fallback-Text)
      $('share').textContent = 'Highscore teilen';
      $('share-text').hidden = true;
      $('share-text').textContent = '';
    }

    if (s.phase === 'error') {
      const e = ERRORS[s.error] || ERRORS.camera_failed;
      const inApp = s.session.inAppBrowser && e.inApp;
      $('e-title').textContent = e.title;
      $('e-text').textContent = inApp ? e.inApp : (typeof e.text === 'function' ? e.text(device) : e.text);
      $('e-copy-link').hidden = !inApp;
    }

    // Fokus für Screenreader/Tastatur beim Wechsel auf einen Screen
    if (active && prev && SCREEN_OF[prev.phase] !== active) {
      // Fokus auf die Überschrift, nicht auf einen Button (sonst wirkt ein Link hervorgehoben)
      const heading = $(active).querySelector('h1, h2, .display');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
  }

  function showPunch(power) {
    const el = $('power');
    el.textContent = power;
    el.classList.remove('show');
    void el.offsetWidth; // Animation neu starten
    el.classList.add('show');

    const edge = $('edge');
    edge.classList.remove('on'); void edge.offsetWidth; edge.classList.add('on');

    if (!prefersReducedMotion()) {
      const top = $('top');
      top.classList.remove('shake'); void top.offsetWidth; top.classList.add('shake');
    }
  }

  /** Restzeit jede Frame aktualisieren (ms). */
  function showTime(ms) {
    const el = $('timer');
    const txt = (ms / 1000).toFixed(1);
    if (el.textContent !== txt) el.textContent = txt;
    el.classList.toggle('low', ms > 0 && ms <= 5000);
  }

  return { render, showPunch, showNotice, showTime };
}
