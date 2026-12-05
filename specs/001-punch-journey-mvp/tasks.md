---
description: "Task list for BLEU GYM Punch – Journey-MVP"
---

# Tasks: BLEU GYM Punch – Journey-MVP

**Input**: Design documents from `specs/001-punch-journey-mvp/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Ja, für alle Module in `src/logic/` (Constitution VII, Plan-Input). Tests zuerst
schreiben, rot sehen, dann implementieren. Browser-/AR-Teile werden per Gerätetest
(quickstart.md) geprüft.

**Organization**: Nach User Stories gruppiert. Reihenfolge: US1 (P1) → US2 (P2) → US4 (P2) →
US3 (P3).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: parallel möglich (andere Datei, keine offene Abhängigkeit)
- **[Story]**: zugehörige User Story (US1–US4)

## Path Conventions

Statische Web-App im Repo-Wurzelverzeichnis: `index.html`, `marker.html`, `styles/`, `src/`,
`tests/`, `vendor/` (siehe plan.md → Project Structure).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Projektgerüst, Aufräumen, Laufzeit-Abhängigkeiten lokal

- [X] T001 Ordner anlegen: `src/logic/`, `src/ar/`, `src/ui/`, `styles/`, `tests/`, `vendor/fonts/` (plan.md → Project Structure)
- [X] T002 [P] `package.json` anlegen mit `"name": "bleugym-punch"`, `"private": true`, `"type": "module"`, `"scripts": {"test": "node --test"}`, ohne Abhängigkeiten (research R9)
- [X] T003 [P] Alte Dateien aus dem Arbeitsstand entfernen: `gyro-version.html`, `qr.html`, `vendor/three.module.min.js` (bleiben im Tag `prototype-ar`; research R8)
- [X] T004 [P] Schrift Anton Regular (SIL OFL) als `vendor/fonts/anton-regular.woff2` ablegen, Lizenztext als `vendor/fonts/OFL.txt` (research R11)
- [X] T005 [P] qrcodejs 1.0.0 nach `vendor/qrcode.min.js` holen (bisher CDN in `marker.html`; research R11)
- [X] T006 [P] `src/config.js`: die 4 Links aus `contracts/url-and-links.md` (Reihenfolge, Label, URL, Event-`target`), `analyticsEndpoint: null`, Konstanten `PUNCHES_PER_ROUND = 3`, `MARKER_GRACE_MS = 1000`, `NO_MARKER_TIMEOUT_MS = 15000`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Design-Tokens und Zustandsmaschine – alle Stories bauen darauf auf

**⚠️ CRITICAL**: Keine Story-Arbeit vor Abschluss dieser Phase

- [X] T007 [P] `styles/app.css`: Design-Tokens auf `:root` (Schwarz `#000`, Petrol `#224D52`, Mint `#70DCBE`, Weiss; ein Radius `--r: 5px`), `@font-face` Anton mit `font-display: swap` und Fallback `Impact, 'Arial Narrow Bold', sans-serif`; Text Helvetica/Arial, min. 14 px; `[hidden]{display:none!important}`; `#error-popup{display:none!important}` (FR-019, FR-025, Constitution IV)
- [X] T008 [P] Test `tests/state.test.js`: Phasen und Übergänge aus `data-model.md` → Game State (Phasen, Übergänge), inkl. ungültige Events ändern nichts (FR-011)
- [X] T009 `src/logic/state.js`: `initialState(session)` und `reduce(state, event)` gemäss `contracts/logic-modules.md` und `data-model.md` → Game State; Zeit nur über Event-Feld `now` (hängt an T008)

**Checkpoint**: `npm test` grün für state; Design-Tokens vorhanden

---

## Phase 3: User Story 1 – Scannen, drei Schläge, Ergebnis, Linkseite (Priority: P1) 🎯 MVP

**Goal**: Die ganze Journey funktioniert auf iPhone und Android mit HIRO-Marker.

**Independent Test**: quickstart.md Szenarien 1–8 auf beiden Geräten.

### Tests for User Story 1 ⚠️

- [X] T010 [P] [US1] Test `tests/score.test.js`: `classifyGesture` (Tipp `dy<25` → `tap`; Wisch ab 60 px → `swipe`, Seite aus `startX` vs. `width/2`, siehe `data-model.md` Punch.side) und `punchPower` (gleiche Eingabe → gleicher Wert, Grenzen laut `data-model.md` Punch.power), `bucket`
- [X] T011 [P] [US1] Test `tests/verdict.test.js`: `data-model.md` Verdict.headline immer gleich; Verdict.tier-Grenzen 899/900/1599/1600/2299/2300; Verdict.line pro Stufe vorhanden
- [X] T012 [P] [US1] Test `tests/physics.test.js`: `stepPendulum` klingt ab (Dämpfung), `applyImpulse` erhöht Geschwindigkeit proportional zur Power, keine NaN bei `dt=0`
- [X] T013 [P] [US1] Test `tests/env.test.js`: `parseSrc` gemäss `data-model.md` Session.src (gültig, ungültig, fehlend → `direkt`); `deviceType` für iPhone/Android/Desktop-UA

### Implementation for User Story 1

- [X] T014 [P] [US1] `src/logic/score.js`: `classifyGesture`, `punchPower` (research R5, ohne `Math.random`; `data-model.md` Punch.power), `bucket` (Grenzen aus `contracts/events.md`)
- [X] T015 [P] [US1] `src/logic/verdict.js`: `verdict(total)` → `data-model.md` Verdict.headline, Verdict.tier, Verdict.line; Platzhaltertexte aus research R7
- [X] T016 [P] [US1] `src/logic/physics.js`: `stepPendulum`, `applyImpulse` (aus `prototype-ar` `index.html:170–200` herausgelöst; research R8)
- [X] T017 [P] [US1] `src/logic/env.js`: `parseSrc` (`data-model.md` Session.src), `deviceType`
- [X] T018 [US1] `src/logic/state.js` erweitern: Round/Punch-Logik — `data-model.md` Round.punches (max. 3), Round.total, Punch.n, Session.bestTotal beim Übergang nach `result`, Session.hintShown nach erstem gezähltem Schlag; Grace-Regel `MARKER_GRACE_MS` bei `IMPACT` (research R6); Tests in `tests/state.test.js` ergänzen
- [X] T019 [P] [US1] `src/ui/audio.js`: `createAudio()` im Klick-Handler, `thump(power)`, `whoosh()` (aus `prototype-ar` `index.html:213–229`, Filter fix auf Sack)
- [X] T020 [US1] `src/ar/punch-game.js`: A-Frame-Komponente `punch-game` mit Boxsack (Petrol/Schwarz, Schriftzug „BLEU GYM" in Anton als Canvas-Textur bis Logo vorliegt), zwei Handschuhen in Markenfarben, Wandmontage; ohne Boxautomat/Ständer; Pendel über `src/logic/physics.js`; Methode `punch(side)` spielt Animation und ruft `onImpact()` bei 50 %; feuert `markerFound`/`markerLost` an Callback (research R8)
- [X] T021 [US1] `src/ar/loader.js`: `preload()` lädt `vendor/ar/aframe.min.js` und `vendor/ar/aframe-ar.js` nacheinander per `<script async>` (Promise); `mount(container, handlers)` fügt nach „Start" die `<a-scene arjs="sourceType: webcam; …">` mit `<a-marker type="pattern" url="vendor/ar/patt.hiro">` und `punch-game` ein; reicht `arjs-video-loaded` → `CAMERA_READY` und `camera-error` → `CAMERA_ERROR` weiter; Resize-Workaround übernehmen (research R1, R2)
- [X] T022 [US1] `src/ui/input.js`: Pointer-Events → `classifyGesture` → `SWIPE{power, side, now}` / `TAP`; ignoriert Ziele innerhalb von Overlays und Buttons; nur aktiv in Phase `ready`
- [X] T023 [US1] `index.html` neu: kein `<a-scene>`, keine Skripte im `<head>` ausser `styles/app.css`; Markup für Startscreen (Logo-Schriftzug, ein Satz „3 Schläge. Zeig, was du drauf hast.", Mint-Button „Start"), Lade-Overlay, HUD („n/3", Punktzahl des Schlags), Wisch-Geste, Ergebnis-Screen (Score, „Du musst noch trainieren!", Zusatzsatz, 4 gleich grosse Link-Buttons aus `src/config.js` mit `target="_blank" rel="noopener"`, „Nochmal"), kleine Datenschutz-Zeile (FR-024); Viewport ohne `user-scalable=no`; `<script type="module" src="src/main.js">`
- [X] T024 [US1] `src/ui/screens.js`: `render(state)` blendet je Phase das passende Overlay/HUD ein (`data-model.md` → Game State Phasen), zeigt Punktzahl-Pop, Zähler, Ergebnis mit `verdict()`; kurzes Bildwackeln bei Treffer, entfällt bei `prefers-reduced-motion` (FR-026)
- [X] T025 [US1] `src/main.js`: Session aus `env.js` (`data-model.md` Session.src, Session.inAppBrowser), `loader.preload()` nach erstem Paint, Start-Klick → Audio erstellen + `START` + `loader.mount`; Schleife `requestAnimationFrame` → `TICK{now}`; `SWIPE` → `punchGame.punch(side)`; `onImpact` → `IMPACT{now}` → bei gezähltem Schlag Sound, Pendel-Impuls, `navigator.vibrate?.(…)`; `REPLAY` ohne neue Kamera-Anfrage (FR-017)
- [X] T026 [US1] Styles für Startscreen, HUD, Ergebnis, Link-Buttons in `styles/app.css` ergänzen: Ergebnis inkl. 4 Links + „Nochmal" ohne Scrollen auf 375×667 (FR-014); keine Glow/Blur/Verläufe
- [ ] T027 [US1] Gerätetest quickstart.md Szenarien 1–8 auf iPhone + Android, Ergebnis protokollieren in `specs/001-punch-journey-mvp/device-test.md` (Constitution VII)

**Checkpoint**: Komplette Journey spielbar; `npm test` grün

---

## Phase 3b: Änderung nach erstem Gerätetest (05.12.2026) – US1

**Anlass**: Jeremys iPhone-Test: Kamerabild halb schwarz; Wunsch nach mehr Versuchen + Score-System
(spec FR-005, FR-017a; research R14; Constitution 1.1.0).

- [X] T045 [US1] Fix Kamerabild nur teilweise sichtbar: Seite am `<html>` statt `<body>` fixieren, `<body>` im AR-Modus durchsichtig (`styles/app.css`, `src/main.js`); im Browser mit 720×1280- und 1280×720-Stream nachgestellt
- [X] T046 [US1] `src/config.js`: `PUNCHES_PER_ROUND` ersetzen durch `ROUND_MS = 15000`, `MAX_PUNCHES = 10`, `RECORD_KEY = 'bleugym-punch:record'`
- [X] T047 [P] [US1] Tests `tests/state.test.js` anpassen/ergänzen: `data-model.md` Round.startedAt (erster Wisch), Round.best, Round.newRecord, Session.record; Ende nach `ROUND_MS` (TICK in ready/searching, IMPACT danach zählt noch) und nach `MAX_PUNCHES`; REPLAY setzt Runde zurück, Rekord bleibt
- [X] T048 [P] [US1] Tests `tests/verdict.test.js`: neue Verdict.tier-Grenzen 1499/1500/2999/3000/4999/5000 (`data-model.md` Verdict.tier)
- [X] T049 [US1] `src/logic/state.js` + `src/logic/verdict.js` umsetzen, bis T047/T048 grün
- [X] T050 [US1] `index.html`, `src/ui/screens.js`, `styles/app.css`: HUD mit Zähler „n/10" und Restzeit; Ergebnis mit bestem Schlag, Rekord und „Neuer Rekord!"; passt weiter auf 375×667
- [X] T051 [US1] `src/main.js`: Rekord beim Start aus `localStorage` lesen (`data-model.md` Session.record), bei `newRecord` schreiben; beides in try/catch
- [X] T052 [US1] Im Browser verifizieren (Zeitrunde, 10-Schläge-Ende, Rekord über Reload) und Gerätetest-Protokoll ergänzen

---

## Phase 4: User Story 2 – Kein Weg endet in einer Sackgasse (Priority: P2)

**Goal**: Jeder Fehlerfall erklärt kurz und führt in ≤ 2 Tipps zur Linkseite.

**Independent Test**: quickstart.md Szenarien 9–11 (+ kein WebGL per DevTools).

### Tests for User Story 2 ⚠️

- [ ] T028 [P] [US2] Tests in `tests/env.test.js`: `isInAppBrowser` (`data-model.md` Session.inAppBrowser) für Instagram-, Facebook-, TikTok-, Line-UA → true; Safari/Chrome → false
- [ ] T029 [P] [US2] Tests in `tests/state.test.js`: alle `error`-Arten aus `data-model.md` Game State, `NO_MARKER_TIMEOUT_MS`, `RETRY`/`SHOW_LINKS`/`links`-Übergänge

### Implementation for User Story 2

- [ ] T030 [US2] `src/logic/env.js`: `isInAppBrowser(ua)` (research R3)
- [ ] T031 [US2] `src/logic/state.js`: Fehler- und `links`-Übergänge vervollständigen (`data-model.md` Game State), bis T029 grün
- [ ] T032 [US2] `src/main.js` + `src/ar/loader.js`: WebGL-Prüfung vor `START` → `CAMERA_ERROR{no_webgl}`; fehlende `navigator.mediaDevices` → `camera_unavailable`; `camera-error`-Mapping `NotAllowedError` → `camera_denied`, sonst `camera_failed` (research R3); `RETRY` aus Kamera-Fehlern lädt die Seite neu
- [ ] T033 [US2] `index.html` + `src/ui/screens.js`: Fehler-Overlay mit Text pro Art (ohne technische Fehlernamen), Buttons „Nochmal versuchen" und „Zu den Links"; `links`-Ansicht mit den 4 Links; In-App-Hinweis auf dem Startscreen („Für AR im Browser öffnen: ⋯ → Im Browser öffnen"), Weitermachen bleibt möglich; Hinweis-Overlay nach 15 s ohne Marker (Licht, Abstand, Marker ganz im Bild)
- [ ] T034 [US2] Gerätetest quickstart.md Szenarien 9–11 auf iPhone + Android in `specs/001-punch-journey-mvp/device-test.md`

**Checkpoint**: US1 + US2 funktionieren unabhängig

---

## Phase 5: User Story 4 – Marker-Seite für den Test (Priority: P2)

**Goal**: Marker + QR im Bleu-Gym-Look, `src` wird in den QR übernommen.

**Independent Test**: `marker.html?src=poster` öffnen, QR scannen → Seite mit `?src=poster`.

- [ ] T035 [US4] `marker.html` neu gestalten: Bleu-Gym-Tokens aus `styles/app.css`, Anton, ein Satz „Scan & schlag zu", HIRO-Marker `vendor/ar/hiro.png`, QR via `vendor/qrcode.min.js` auf `<BASE>/?src=<src|test>` (`contracts/url-and-links.md`); Druckansicht schwarz auf weiss
- [ ] T036 [US4] Gerätetest: Marker-Erkennung < 2 s aus 30–80 cm in 9/10 Versuchen (SC-003), in `specs/001-punch-journey-mvp/device-test.md`

---

## Phase 6: User Story 3 – Wissen, ob es wirkt (Priority: P3)

**Goal**: Anonyme Ereignisse pro Quelle, ohne Cookies.

**Independent Test**: quickstart.md Szenario 12.

- [ ] T037 [P] [US3] Test `tests/track.test.js`: `makeEvent` akzeptiert nur Namen/props aus `contracts/events.md`, setzt `src` aus `data-model.md` Session.src und `device`; unbekannte Namen → `null`
- [ ] T038 [US3] `src/logic/track.js`: `makeEvent(name, ctx, props)` gemäss `contracts/events.md`
- [ ] T039 [US3] `src/ui/track-sink.js`: `send(event)` → `console.debug` oder `navigator.sendBeacon(config.analyticsEndpoint, …)`, Fehler verschlucken
- [ ] T040 [US3] `src/main.js`: Ereignisse an den Stellen aus `contracts/events.md` auslösen (page_view, start, camera_ok, marker_found, punch, result, link_click, replay, error)

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T041 [P] Ladebudget messen (quickstart.md §4): kritischer Pfad ≤ 60 KB gzip, Startscreen < 1,5 s „Fast 4G"; Ergebnis in `specs/001-punch-journey-mvp/device-test.md`
- [ ] T042 [P] `README.md` im Repo-Wurzelverzeichnis: Zweck, `npm test`, `python3 serve.py`, Verweis auf `specs/001-punch-journey-mvp/quickstart.md`
- [ ] T043 Prinzip-IV-Durchsicht: keine Farben ausserhalb der Tokens, kein Glow/Blur/Verlauf, ein Radius, Schrift ≥ 14 px in `styles/app.css`, `index.html`, `marker.html`
- [ ] T044 quickstart.md komplett (Szenarien 1–13) auf beiden Geräten durchlaufen und `device-test.md` abschliessen

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → **US1 (3)** → **US2 (4)**, **US4 (5)**, **US3 (6)** → **Polish (7)**
- US2 erweitert `state.js`, `env.js`, `screens.js`, `main.js` aus US1 → nach US1
- US4 (`marker.html`) ist unabhängig von US1-Code, braucht nur T005 + T007 → kann parallel zu US1 laufen
- US3 braucht `main.js` aus US1

### Within Each User Story

- Tests vor Implementierung (rot → grün)
- `src/logic/*` vor `src/ar/*`, `src/ui/*`, dann `src/main.js`, dann Gerätetest

### Parallel Opportunities

- Setup: T002–T006 parallel
- Foundational: T007 ∥ T008
- US1: Tests T010–T013 parallel; danach T014–T017 + T019 parallel
- US2: T028 ∥ T029
- US4 komplett parallel zu US1 ab Phase 2

## Parallel Example: User Story 1

```text
Zuerst parallel: T010 score.test, T011 verdict.test, T012 physics.test, T013 env.test
Dann parallel:   T014 score.js, T015 verdict.js, T016 physics.js, T017 env.js, T019 audio.js
Dann seriell:    T018 → T020 → T021 → T022 → T023 → T024 → T025 → T026 → T027
```

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 + 2
2. Phase 3 (US1) → Gerätetest → **STOP & VALIDIEREN** mit 1–2 Personen
3. Dann US2 (Fehlerfälle), US4 (Marker-Seite), US3 (Messung)

### Incremental Delivery

Nach jeder Story: `npm test` grün, Gerätetest protokolliert, Commit nur nach Freigabe von
Jeremy (Constitution).
