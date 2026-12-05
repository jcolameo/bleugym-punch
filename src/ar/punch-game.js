// A-Frame-Komponente: Boxsack auf dem Marker, zwei Handschuhe vor der Kamera.
// Übernommen aus prototype-ar (index.html:30–206), reduziert auf ein Ziel und Wandmontage.
// Kennt keinen Spielzustand: main.js steuert über punch() / hit() und hört auf die Callbacks.

import { REST, stepPendulum, applyImpulse } from '../logic/physics.js';

const BRAND = { black: 0x0b0b0b, petrol: 0x224d52, mint: 0x70dcbe, white: 0xf4f4f4, metal: 0x9a9a9a };
const PIVOT = { x: 0, y: 1.1, z: 0.62 };

/**
 * opts (alle optional, Standard = AR.js mit HIRO-Marker):
 *   anchor:   CSS-Selektor des Anker-Elements        ('a-marker' | '[mindar-image-target]')
 *   found / lost: Event-Namen am Anker               ('markerFound'/'markerLost' | 'targetFound'/'targetLost')
 *   rotateX:  Drehung des Inhalts (AR.js-Marker liegt in der xz-Ebene → -π/2; MindAR-Bild in xy → 0)
 *   scale, offsetY: Grösse/Lage relativ zum Anker (1 = Markerbreite)
 */
export function registerPunchGame(AFRAME, opts = {}) {
  if (AFRAME.components['punch-game']) return;
  const THREE = AFRAME.THREE;
  const o = { anchor: 'a-marker', found: 'markerFound', lost: 'markerLost', rotateX: -Math.PI / 2, scale: 1, offsetY: 0, ...opts };

  AFRAME.registerComponent('punch-game', {
    init() {
      this.marker = this.el.querySelector(o.anchor);
      this.callbacks = { onImpact: () => {}, onMarker: () => {} };
      this.ready = false;
      this.marker.addEventListener(o.found, () => this.callbacks.onMarker(true));
      this.marker.addEventListener(o.lost, () => this.callbacks.onMarker(false));
      if (this.el.hasLoaded) this.build(); else this.el.addEventListener('loaded', () => this.build());
    },

    setCallbacks(cb) { Object.assign(this.callbacks, cb); },

    build() {
      // Inhalt wie an einer Wand: x rechts, y oben, z zum Spieler (Marker auf Bildschirm/Poster/Shirt)
      // Kamera erst nach "loaded" sicher verfügbar (a-camera hat kein [camera]-Attribut im DOM)
      this.camEl = this.el.camera?.el || this.el.querySelector('[camera]');
      this.content = new THREE.Group();
      this.content.rotation.set(o.rotateX, 0, 0);
      this.content.scale.setScalar(o.scale);
      this.content.position.y = o.offsetY;
      this.marker.object3D.add(this.content);
      this.buildBag();
      this.buildGloves();
      this.ready = true;
    },

    buildBag() {
      const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
      const metal = mat(BRAND.metal, { metalness: 0.9, roughness: 0.3 });
      const leather = mat(BRAND.petrol);
      const band = mat(BRAND.black, { roughness: 0.6 });
      const bag = new THREE.Group();
      this.content.add(bag);

      // Wandhalterung
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.04), metal); plate.position.set(0, 1.15, 0.02); bag.add(plate);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.65), metal); arm.position.set(0, 1.15, 0.33); bag.add(arm);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), metal); brace.position.set(0, 1.0, 0.2); brace.rotation.x = -0.6; bag.add(brace);

      // Pendel
      const pivot = this.bagPivot = new THREE.Group();
      pivot.position.set(PIVOT.x, PIVOT.y, PIVOT.z);
      bag.add(pivot);
      const R = 0.24, L = 1.25, chain = 0.28;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.97, L, 40), leather); body.position.y = -chain - L / 2; pivot.add(body);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), band);
      cap.scale.y = 0.25; cap.position.y = -chain; pivot.add(cap);
      const capB = cap.clone(); capB.rotation.x = Math.PI; capB.position.y = -chain - L; pivot.add(capB);
      for (const y of [-chain - 0.2, -chain - L + 0.2]) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 0.05, 40), mat(BRAND.mint));
        b.position.y = y; pivot.add(b);
      }
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        const p = new THREE.Vector3(Math.cos(a) * R * 0.8, -chain, Math.sin(a) * R * 0.8);
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, p.length(), 6), metal);
        ch.position.copy(p).multiplyScalar(0.5);
        ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize().negate());
        pivot.add(ch);
      }

      // Schriftzug (Platzhalter bis Logo-Datei vorliegt, research R11)
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const tex = new THREE.CanvasTexture(c);
      if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace; else tex.encoding = THREE.sRGBEncoding;
      const draw = () => {
        const g = c.getContext('2d');
        g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 512, 128);
        g.fillStyle = '#ffffff'; g.font = '84px Anton, Impact, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BLEU GYM', 256, 68);
        tex.needsUpdate = true;
      };
      draw();
      document.fonts?.load('84px Anton').then(draw, () => {});
      const logo = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 1.006, R * 1.006, 0.26, 40, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
      logo.position.y = -chain - L * 0.4;
      pivot.add(logo);

      this.bagS = { ...REST };
    },

    buildGloves() {
      const camObj = this.camEl.object3D;
      const glove = new THREE.MeshStandardMaterial({ color: BRAND.black, roughness: 0.35, metalness: 0.05 });
      const cuffM = new THREE.MeshStandardMaterial({ color: BRAND.white, roughness: 0.6 });
      const strapM = new THREE.MeshStandardMaterial({ color: BRAND.mint, roughness: 0.5 });
      const mk = side => {
        const sx = side === 'left' ? -1 : 1;
        const g = new THREE.Group();
        const fist = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 24), glove); fist.scale.set(1, 0.9, 1.25); g.add(fist);
        const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 24), glove); kn.scale.set(1.05, 0.85, 0.8); kn.position.set(0, 0.02, -0.055); g.add(kn);
        const th = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), glove); th.scale.set(1, 1, 2.2); th.position.set(-sx * 0.062, -0.012, -0.025); g.add(th);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.1, 28), cuffM); cuff.rotation.x = Math.PI / 2; cuff.position.z = 0.1; g.add(cuff);
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.03, 28), strapM); strap.rotation.x = Math.PI / 2; strap.position.z = 0.085; g.add(strap);
        camObj.add(g);
        return { g, side, sx, t: -1, hit: false };
      };
      this.gloves = { left: mk('left'), right: mk('right') };
    },

    /** Startet die Schlag-Animation; onImpact() wird bei 50 % gerufen. */
    punch(side) {
      if (!this.ready) return false;
      let gl = this.gloves[side];
      const busy = x => x.t >= 0 && x.t < 0.6;
      if (busy(gl)) {
        const other = this.gloves[side === 'left' ? 'right' : 'left'];
        if (busy(other)) return false;
        gl = other;
      }
      gl.t = 0; gl.hit = false;
      return true;
    },

    /** Gezählter Treffer: Sack schwingt in Schlagrichtung. */
    hit(power, side) {
      if (!this.ready) return;
      const cam = this.content.worldToLocal(this.camEl.object3D.getWorldPosition(new THREE.Vector3()));
      const d = new THREE.Vector3(PIVOT.x, 0, PIVOT.z).sub(new THREE.Vector3(cam.x, 0, cam.z));
      if (d.lengthSq() < 1e-6) d.set(0, 0, -1);
      d.normalize();
      this.bagS = applyImpulse(this.bagS, power, side, d.x, d.z);
    },

    tick(time, dms) {
      if (!this.ready) return;
      const dt = Math.min(0.05, (dms || 16) / 1000);

      // Sichtfeld aus der Projektionsmatrix (AR.js setzt sie), damit die Handschuhe unten im Bild sitzen
      const cam = this.el.camera;
      const e = cam ? cam.projectionMatrix.elements : null;
      // Einheit u: AR.js rechnet in "Metern" (near 0.1 → u=1), MindAR in Bildpixeln (near 10 → u=20).
      // Die Handschuhe müssen hinter der vorderen Sichtgrenze (near) liegen, sonst werden sie weggeschnitten.
      const u = cam && cam.near > 0.5 ? cam.near * 2 : 1;
      const D = u;
      const halfH = e && e[5] ? D / Math.abs(e[5]) : 0.6 * u;
      const halfW = e && e[0] ? D / Math.abs(e[0]) : 0.35 * u;
      // Grösse relativ zur sichtbaren Bildbreite. AR.js: wie im Prototyp mit Grenzen 1.2–3.
      // MindAR hat ein viel engeren Sichtwinkel; dort würde die Untergrenze die Handschuhe riesig machen.
      const raw = Math.min(halfW, halfH) * 3.4;
      const s = u === 1 ? Math.min(3, Math.max(1.2, raw)) : raw;
      for (const gl of Object.values(this.gloves)) {
        gl.g.scale.setScalar(s);
        const rx = gl.sx * halfW * 0.55, ry = -halfH * 0.78, rz = -D;
        if (gl.t >= 0) {
          gl.t += dt / 0.22;
          const k = Math.sin(Math.min(1, gl.t) * Math.PI);
          gl.g.position.set(rx * (1 - k * 0.85), ry + k * halfH * 0.45, rz - k * 0.9 * u);
          gl.g.rotation.set(0.25 - k * 0.3, -gl.sx * 0.25 * (1 - k), gl.sx * 0.2 * (1 - k));
          if (!gl.hit && gl.t >= 0.5) { gl.hit = true; this.callbacks.onImpact(gl.side); }
          if (gl.t >= 1) gl.t = -1;
        } else {
          gl.g.position.set(rx, ry + Math.sin(time / 400 + gl.sx) * halfH * 0.015, rz);
          gl.g.rotation.set(0.25, -gl.sx * 0.25, gl.sx * 0.2);
        }
      }

      this.bagS = stepPendulum(this.bagS, dt);
      this.bagPivot.rotation.set(this.bagS.ax, 0, this.bagS.az);
    },
  });
}
