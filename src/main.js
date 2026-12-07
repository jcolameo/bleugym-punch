// Verdrahtung: Zustand ↔ Screens ↔ AR ↔ Eingabe ↔ Sound.
// Alle Entscheidungen trifft src/logic/state.js; hier passieren nur die Nebenwirkungen.

import { initialState, reduce, timeLeft } from './logic/state.js';
import { parseSrc, isInAppBrowser, deviceType } from './logic/env.js';
import { createScreens } from './ui/screens.js';
import { attachInput } from './ui/input.js';
import { createAudio } from './ui/audio.js';
import { preload, mount, hasWebGL } from './ar/loader.js';
import { RECORD_KEY } from './config.js';
import { shareText, publicUrl } from './logic/share.js';

const $ = id => document.getElementById(id);
const now = () => performance.now();

// Persönlicher Rekord nur auf dem Gerät; privates Surfen o. ä. → gilt nur für diesen Besuch
function loadRecord() {
  try { return Math.max(0, parseInt(localStorage.getItem(RECORD_KEY), 10) || 0); } catch (_) { return 0; }
}
function saveRecord(v) {
  try { localStorage.setItem(RECORD_KEY, String(v)); } catch (_) { /* ignorieren */ }
}

const device = deviceType(navigator.userAgent);
let state = initialState({ src: parseSrc(location.search), inAppBrowser: isInAppBrowser(navigator.userAgent), record: loadRecord() });
let game = null;
let audio = null;

const ui = createScreens({
  device,
  onLinkClick: () => {},
});

// SPIKE ?debug=1: Messwerte fürs Bild-Tracking (Zeit bis erkannt, Verluste, Anteil sichtbar)
const debug = new URLSearchParams(location.search).get('debug') === '1' ? (() => {
  const el = document.createElement('pre');
  el.style.cssText = 'position:fixed;left:8px;top:64px;z-index:30;margin:0;padding:6px 8px;background:rgba(0,0,0,.72);color:#70dcbe;font:12px/1.3 monospace;border-radius:5px;pointer-events:none';
  document.body.appendChild(el);
  const d = { camAt: 0, firstAt: 0, found: 0, lost: 0, visibleMs: 0, since: 0, visible: false };
  return {
    on(e) {
      const t = e.now ?? now();
      if (e.type === 'CAMERA_READY') d.camAt = t;
      if (e.type === 'MARKER_FOUND' && !d.visible) { d.visible = true; d.found++; d.since = t; if (!d.firstAt) d.firstAt = t; }
      if (e.type === 'MARKER_LOST' && d.visible) { d.visible = false; d.lost++; d.visibleMs += t - d.since; }
    },
    draw() {
      const t = now(), run = d.camAt ? t - d.camAt : 0;
      const vis = d.visibleMs + (d.visible ? t - d.since : 0);
      el.textContent = [
        `erkannt nach: ${d.firstAt ? ((d.firstAt - d.camAt) / 1000).toFixed(1) + ' s' : '–'}`,
        `gefunden/verloren: ${d.found}/${d.lost}`,
        `sichtbar: ${run ? Math.round(100 * vis / run) : 0} %`,
        `jetzt: ${d.visible ? 'ERKANNT' : 'sucht'}`,
      ].join('\n');
    },
  };
})() : null;

function dispatch(event) {
  debug?.on(event);
  const prev = state;
  state = reduce(state, event);
  if (state === prev) return;
  effects(prev, state, event);
  ui.render(state, prev);
}

function effects(prev, s, e) {
  if (s.reload) { location.reload(); return; }

  // Hinweise nur direkt nach der auslösenden Eingabe zeigen
  if (s.notice && (e.type === 'TAP' || e.type === 'SWIPE' || e.type === 'IMPACT')) ui.showNotice(s.notice);

  // Schlag beginnt: Handschuh-Animation, Treffer kommt über onImpact zurück
  if (s.phase === 'punching' && prev.phase !== 'punching') {
    const started = game?.punch(s.pendingPunch.side);
    if (!started) setTimeout(() => dispatch({ type: 'IMPACT', now: now() }), 110);
  }

  if (s.phase === 'result' && prev.phase !== 'result' && s.round.newRecord) saveRecord(s.session.record);

  if (e.type === 'IMPACT') {
    if (s.lastPunch && s.lastPunch !== prev.lastPunch) {
      const { power, side } = s.lastPunch;
      audio?.thump(power);
      game?.hit(power, side);
      navigator.vibrate?.(20 + Math.round(power / 12));
      ui.showPunch(power);
    } else {
      audio?.whoosh();
    }
  }
}

// ---------- Start ----------
async function start() {
  audio = createAudio(); // muss synchron im Tipp passieren (iOS)
  dispatch({ type: 'START', webgl: hasWebGL() });
  if (state.phase !== 'loading') return;
  document.documentElement.classList.add('ar'); // am <html>, siehe styles/app.css
  try {
    game = await mount({
      onCameraReady: () => dispatch({ type: 'CAMERA_READY', now: now() }),
      onCameraError: kind => dispatch({ type: 'CAMERA_ERROR', kind }),
      onMarker: found => dispatch({ type: found ? 'MARKER_FOUND' : 'MARKER_LOST', now: now() }),
      onImpact: () => dispatch({ type: 'IMPACT', now: now() }),
    });
  } catch (err) {
    console.error(err);
    dispatch({ type: 'CAMERA_ERROR', kind: 'camera_failed' });
  }
}

$('go').addEventListener('click', start);
$('again').addEventListener('click', () => { audio?.resume(); dispatch({ type: 'REPLAY', now: now() }); });
$('retry').addEventListener('click', () => dispatch({ type: 'RETRY', now: now() }));
$('links-retry').addEventListener('click', () => dispatch({ type: 'RETRY', now: now() }));
$('to-links').addEventListener('click', () => dispatch({ type: 'SHOW_LINKS' }));
// Highscore teilen: Geräte-Menü → Clipboard → markierbarer Text (contracts/share.md)
$('share').addEventListener('click', async e => {
  const btn = e.currentTarget;
  const text = shareText(state.session.record);
  const url = publicUrl(location.href);

  if (navigator.share) {
    try { await navigator.share({ title: 'BLEU GYM Punch', text, url }); return; }
    catch (err) { if (err?.name === 'AbortError') return; }
  }

  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    btn.textContent = 'Kopiert ✓';
  } catch (_) {
    const p = $('share-text');
    p.textContent = `${text} ${url}`;
    p.hidden = false;
  }
});
// In-App-Browser: Link kopieren, damit man ihn in Safari/Chrome einfügen kann
for (const id of ['copy-link', 'e-copy-link']) {
  $(id).addEventListener('click', async e => {
    const btn = e.currentTarget, url = location.href;
    try { await navigator.clipboard.writeText(url); btn.textContent = 'Link kopiert ✓'; }
    catch (_) { btn.textContent = url; }
  });
}

attachInput({
  isActive: () => state.phase === 'searching' || state.phase === 'ready' || state.phase === 'punching',
  onGesture: g => dispatch(g.type === 'swipe'
    ? { type: 'SWIPE', power: g.power, side: g.side, now: now() }
    : { type: 'TAP' }),
});

// Zeit-Takt für Timeouts (kein Marker, Grace-Zeit)
(function loop() {
  const t = now();
  debug?.draw();
  if (state.phase === 'searching' || state.phase === 'ready') dispatch({ type: 'TICK', now: t });
  if (state.phase === 'searching' || state.phase === 'ready' || state.phase === 'punching') ui.showTime(timeLeft(state, t));
  requestAnimationFrame(loop);
})();

document.addEventListener('visibilitychange', () => { if (!document.hidden) audio?.resume(); });

// AR-Bibliotheken im Hintergrund laden, sobald der Startscreen steht
const idle = window.requestIdleCallback || (cb => setTimeout(cb, 300));
addEventListener('load', () => idle(() => preload().catch(err => console.warn('AR preload', err))));

ui.render(state, null);
