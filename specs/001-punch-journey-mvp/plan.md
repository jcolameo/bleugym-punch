# Implementation Plan: BLEU GYM Punch – Journey-MVP

**Branch**: `001-punch-journey-mvp` | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-punch-journey-mvp/spec.md`

## Summary

Die komplette Journey (Start → Kamera → Marker → 3 Wisch-Schläge → Ergebnis mit Forced Loss →
4 Links) als schlanker, statischer Web-Prototyp. Der bestehende AR-Stack (A-Frame 1.3 + AR.js
3.4.5, HIRO-Marker) bleibt, wird aber erst nach dem Startscreen geladen und startet die Kamera
erst nach „Start". Die Spiellogik wird aus dem Prototyp herausgelöst in reine, getestete
ES-Module (Zustandsmaschine, Score, Fazit, Physik, Umgebung, Events). Darstellung im
Bleu-Gym-Look. Details: [research.md](./research.md).

## Technical Context

**Language/Version**: HTML5, CSS, JavaScript (ES2020-Module, ohne Transpiler)

**Primary Dependencies**: A-Frame 1.3.0 + AR.js 3.4.5 (vorhanden in `vendor/ar/`), qrcodejs 1.0.0
(neu nach `vendor/`), Schrift Anton (OFL, neu nach `vendor/fonts/`). Keine npm-Abhängigkeiten.

**Storage**: nur der persönliche Rekord (eine Zahl) in `localStorage` auf dem Gerät, mit try/catch (research R14)

**Testing**: `node --test` (Node ≥ 20) für `src/logic/`; Gerätetests nach
[quickstart.md](./quickstart.md)

**Target Platform**: iOS Safari (aktuell/vorletzt), Android Chrome (aktuell); HTTPS nötig

**Project Type**: statische Web-App (Single Page), GitHub Pages

**Performance Goals**: Startscreen < 1,5 s auf „Fast 4G"; Spiel ≥ 30 fps auf Mittelklasse-Handys;
Marker-Erkennung < 2 s

**Constraints**: kritischer Pfad bis Startscreen ≤ 60 KB gzip; AR-Paket (~1,06 MB gzip) lädt im
Hintergrund; keine Cookies, Storage nur für den lokalen Rekord; keine Laufzeit-CDNs

**Scale/Scope**: 2 Seiten (`index.html`, `marker.html`), 8 Phasen, ~10 JS-Module, ~600 Zeilen

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Prinzip | Vor Research | Nach Design | Beleg |
|---|---|---|---|---|
| I | Journey ist der Massstab | ✅ | ✅ | Phasen = Journey-Schritte (data-model); nichts ausserhalb |
| II | AR im Kern, ohne Sackgasse | ✅ | ✅ | Kamera nach „Start" (R2); jeder `error` hat „Zu den Links" (R3) |
| III | Forced Loss | ✅ | ✅ | `verdict.js` konstantes Fazit, Sprüche ohne Körper/Geschlecht/Alter (R7) |
| IV | Bleu-Gym-Marke | ✅ | ✅ | Tokens Schwarz/Petrol/Mint/Weiss, Anton, ein Radius; Glow/Blur/Verläufe entfernt (R8) |
| V | Mobile-first & leicht | ⚠️ | ✅ (mit Begründung) | AR-Paket ~1 MB bleibt, aber nicht mehr blockierend (R1, R12) → Complexity Tracking |
| VI | Einfachheit | ✅ | ✅ | ein Ziel, keine Schalter, Zustandsmaschine, keine Daten (R4, R10) |
| VII | Verifikation | ✅ | ✅ | `node --test` für Logik, Gerätetest-Protokoll (quickstart) |

**Ergebnis**: Bestanden. Eine bewusste Abweichung bei V, begründet unten.

## Project Structure

### Documentation (this feature)

```text
specs/001-punch-journey-mvp/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── url-and-links.md
│   ├── events.md
│   └── logic-modules.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
index.html               # Shell: Startscreen-Markup, Overlays, lädt styles + src/main.js
marker.html              # Marker + QR im Bleu-Gym-Look (?src= wird in den QR übernommen)
package.json             # nur "type": "module" + "test": "node --test"
serve.py                 # unverändert (HTTPS fürs Handy)
styles/
└── app.css              # Design-Tokens, Screens, HUD, #error-popup ausgeblendet
src/
├── config.js            # Links, Analytics-Endpunkt (null), Konstanten
├── main.js              # Verdrahtung: Zustand ↔ UI ↔ AR ↔ Input ↔ Events
├── logic/               # rein, getestet
│   ├── state.js
│   ├── score.js
│   ├── verdict.js
│   ├── physics.js
│   ├── env.js
│   └── track.js
├── ar/
│   ├── loader.js        # lädt aframe/aframe-ar vor, fügt Szene nach „Start" ein, Kamera-Events
│   └── punch-game.js    # A-Frame-Komponente: Sack, Handschuhe, Marker-Events, Animation
└── ui/
    ├── screens.js       # rendert Phase → sichtbares Overlay/HUD
    ├── input.js         # Pointer-Events → classifyGesture → SWIPE/TAP
    ├── audio.js         # WebAudio Punch/Whoosh
    └── track-sink.js    # console / sendBeacon
tests/
├── state.test.js
├── score.test.js
├── verdict.test.js
├── physics.test.js
├── env.test.js
└── track.test.js
vendor/
├── ar/                  # vorhanden (aframe, aframe-ar, camera_para.dat, patt.hiro, hiro.png)
├── fonts/anton-regular.woff2   # neu
└── qrcode.min.js        # neu (statt CDN)
```

Entfernt aus dem Arbeitsstand (bleiben im Tag `prototype-ar`): `gyro-version.html`, `qr.html`,
`vendor/three.module.min.js`.

**Structure Decision**: Eine statische Single-Page-App im Repo-Wurzelverzeichnis, damit GitHub
Pages sie ohne Build ausliefert. Trennung `logic/` (rein, Node-testbar) von `ar/` und `ui/`
(Browser), damit Prinzip VII ohne Browser-Testframework erfüllt ist.

## Offene Punkte (blockieren die Umsetzung nicht)

- **Logo-Datei** (SVG/PNG) von Jeremy: bis dahin Schriftzug „BLEU GYM" in Anton.
- **Sprüche** (research R7) sind Platzhalter, Freigabe mit Pascal.
- **Analytics-Tool** und **Veröffentlichungsort** (R10, R13): nach der Umsetzung entscheiden.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Prinzip V: AR-Paket ~1,06 MB gzip | AR ist laut Prinzip II Kern; HIRO-Tracking mit A-Frame/AR.js ist im Prototyp erprobt | three.js-only-AR.js spart ~440 KB, erfordert aber Neubau von Szene/Kamera/Resize – zu viel für einen schlanken Prototyp. Abgefedert: lädt nach dem Startscreen im Hintergrund (R12) |
