// Lädt A-Frame + AR.js im Hintergrund und fügt die AR-Szene erst nach "Start" ein,
// damit die Kamera-Erlaubnis nicht vor dem Startscreen kommt (research R1, R2).

import { registerPunchGame } from './punch-game.js';

// AR-Backend: Standard AR.js + HIRO. SPIKE: ?ar=mindar → Bild-Tracking (MindAR) auf spike/targets/<target>.mind
const params = new URLSearchParams(location.search);
export const BACKEND = params.get('ar') === 'mindar' ? 'mindar' : 'arjs';
const TARGET = /^[a-z0-9-]{1,40}$/.test(params.get('target') || '') ? params.get('target') : 'gloves-qr';

const SCRIPTS = {
  arjs: ['vendor/ar/aframe.min.js', 'vendor/ar/aframe-ar.js'],
  mindar: ['vendor/aframe-1.5/aframe.min.js', 'vendor/mindar/mindar-image-aframe.prod.js'],
}[BACKEND];
let preloadPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false; // Reihenfolge: aframe-ar braucht AFRAME
    s.onload = resolve;
    s.onerror = () => reject(new Error('load ' + src));
    document.head.appendChild(s);
  });
}

/** Startet das Laden (einmalig). Reihenfolge ist wichtig, darum nacheinander. */
export function preload() {
  if (!preloadPromise) {
    preloadPromise = SCRIPTS.reduce((p, src) => p.then(() => loadScript(src)), Promise.resolve());
  }
  return preloadPromise;
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (_) {
    return false;
  }
}

/** AR.js meldet keinen Fehlergrund; den holen wir über die Permissions-API (research R3). */
async function cameraErrorKind() {
  try {
    const p = await navigator.permissions?.query({ name: 'camera' });
    if (p?.state === 'denied') return 'camera_denied';
  } catch (_) { /* Browser kennt "camera" nicht */ }
  return 'camera_failed';
}

const ARJS_SCENE = `
<a-scene embedded vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false"
  loading-screen="enabled: false"
  renderer="antialias: true; alpha: true; colorManagement: true"
  arjs="sourceType: webcam; debugUIEnabled: false; detectionMode: mono; cameraParametersUrl: vendor/ar/camera_para.dat;"
  punch-game>
  <a-entity light="type: ambient; color: #fff; intensity: 0.75"></a-entity>
  <a-entity light="type: directional; color: #fff; intensity: 0.9" position="0.5 1 1"></a-entity>
  <a-marker type="pattern" url="vendor/ar/patt.hiro" emitevents="true"
    smooth="true" smoothCount="6" smoothTolerance="0.01" smoothThreshold="2"></a-marker>
  <a-entity camera></a-entity>
</a-scene>`;

const MINDAR_SCENE = `
<div id="ar-root">
<a-scene embedded vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false"
  loading-screen="enabled: false" color-space="sRGB"
  renderer="antialias: true; alpha: true; colorManagement: true"
  mindar-image="imageTargetSrc: spike/targets/${TARGET}.mind; autoStart: false; uiLoading: no; uiScanning: no; uiError: no; filterMinCF: 0.0001; filterBeta: 0.001"
  punch-game>
  <a-entity light="type: ambient; color: #fff; intensity: 0.9"></a-entity>
  <a-entity light="type: directional; color: #fff; intensity: 1.2" position="0.5 1 1"></a-entity>
  <a-camera position="0 0 0" look-controls="enabled: false" wasd-controls="enabled: false"></a-camera>
  <a-entity mindar-image-target="targetIndex: 0"></a-entity>
</a-scene>
</div>`;

// MindAR: Bild liegt in der xy-Ebene (kein Drehen), 1 Einheit = Bildbreite; Sack etwas kleiner, über den Handschuhen
const PUNCH_OPTS = {
  arjs: {},
  mindar: { anchor: '[mindar-image-target]', found: 'targetFound', lost: 'targetLost', rotateX: 0, scale: 0.8, offsetY: -0.1 },
}[BACKEND];

/**
 * Fügt die Szene ein (startet die Kamera).
 * handlers: { onCameraReady, onCameraError(kind), onMarker(found), onImpact(side) }
 * Gibt die punch-game-Komponente zurück, sobald sie gebaut ist.
 */
export async function mount(handlers) {
  if (!navigator.mediaDevices?.getUserMedia) {
    handlers.onCameraError('camera_unavailable');
    return null;
  }
  await preload();
  registerPunchGame(window.AFRAME, PUNCH_OPTS);
  return BACKEND === 'mindar' ? mountMindar(handlers) : mountArjs(handlers);
}

async function mountMindar(handlers) {
  const tpl = document.createElement('template');
  tpl.innerHTML = MINDAR_SCENE.trim();
  const root = tpl.content.firstElementChild;
  document.body.prepend(root);
  const scene = root.querySelector('a-scene');
  await new Promise(r => (scene.hasLoaded ? r() : scene.addEventListener('loaded', r, { once: true })));
  scene.addEventListener('arReady', () => handlers.onCameraReady(), { once: true });
  scene.addEventListener('arError', async () => handlers.onCameraError(await cameraErrorKind()), { once: true });
  const game = scene.components['punch-game'];
  game.setCallbacks({ onMarker: handlers.onMarker, onImpact: handlers.onImpact });
  scene.systems['mindar-image-system'].start(); // startet Kamera + Tracking
  return game;
}

async function mountArjs(handlers) {

  window.addEventListener('camera-error', async () => handlers.onCameraError(await cameraErrorKind()), { once: true });
  window.addEventListener('arjs-video-loaded', () => {
    handlers.onCameraReady();
    // AR.js berechnet die Grösse erst beim Resize korrekt (v. a. iPhone hochkant)
    [50, 300, 1000, 2500].forEach(ms => setTimeout(() => window.dispatchEvent(new Event('resize')), ms));
  }, { once: true });
  window.addEventListener('orientationchange', () => setTimeout(() => window.dispatchEvent(new Event('resize')), 400));

  const tpl = document.createElement('template');
  tpl.innerHTML = ARJS_SCENE.trim();
  const scene = tpl.content.firstElementChild;
  // Wie im Prototyp direkt in <body>: AR.js berechnet Video-/Canvas-Grösse relativ zum Fenster
  document.body.prepend(scene);

  await new Promise(r => (scene.hasLoaded ? r() : scene.addEventListener('loaded', r, { once: true })));
  const game = scene.components['punch-game'];
  game.setCallbacks({ onMarker: handlers.onMarker, onImpact: handlers.onImpact });
  return game;
}
