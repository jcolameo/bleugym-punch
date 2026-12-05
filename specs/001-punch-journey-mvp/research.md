# Research: BLEU GYM Punch – Journey-MVP

**Feature**: `001-punch-journey-mvp` · **Datum**: 2026-12-05

Jede Entscheidung: **Decision** · **Rationale** · **Alternatives considered**.

## R1 – AR-Stack

- **Decision**: Die vorhandenen, versionierten Dateien bleiben: A-Frame 1.3.0 und AR.js 3.4.5
  (`vendor/ar/`), Pattern-Marker HIRO. Sie werden aber **nicht mehr im `<head>` geladen**, sondern
  nach dem ersten Anzeigen des Startscreens im Hintergrund nachgeladen, und die A-Frame-Szene
  wird erst nach dem Tipp auf „Start" ins DOM eingefügt.
- **Rationale**: Der Stack funktioniert mit HIRO auf iOS und Android (im Prototyp belegt). Ein
  Wechsel kostet Zeit ohne Nutzen für einen schlanken Journey-Prototyp. Das eigentliche Problem
  ist nicht die Bibliothek, sondern *wann* sie lädt und die Kamera startet (Audit T2, T13, 3.4).
- **Alternatives considered**:
  - *AR.js-Variante nur mit three.js (ohne A-Frame)*: ~440 KB weniger, aber Szene, Kamera-Rig und
    Resize-Logik neu schreiben. Für später, wenn das Ladebudget drückt.
  - *MindAR (Bildtracking)*: nötig für das spätere „Merch-Motiv als Marker", jetzt nicht.
  - *WebXR*: auf iOS Safari nicht verfügbar → ausgeschlossen.

## R2 – Kamera erst nach „Start"

- **Decision**: `index.html` enthält keine `<a-scene>`. `ar/loader.js` lädt beim Seitenstart die
  zwei Skripte per dynamischem `<script async>` vor (Promise). Bei „Start" wartet der Code auf
  das Promise, fügt dann die Szene mit `arjs="sourceType: webcam; …"` ein; erst dadurch ruft
  AR.js `getUserMedia` auf.
- **Rationale**: `getUserMedia` braucht keine Nutzergeste, die Erlaubnis kommt also zuverlässig
  nach „Start" (FR-002). AudioContext wird synchron im Klick-Handler erstellt (iOS-Pflicht).
- **Alternatives considered**: Szene mit `arjs` im HTML und Webcam pausieren → AR.js startet die
  Kamera trotzdem beim Initialisieren (heutiger Fehler T2).

## R3 – Fehlerfälle erkennen

- **Decision**:
  - *Keine Kamera-API*: `navigator.mediaDevices?.getUserMedia` fehlt (z. B. unsicherer Kontext) →
    Zustand `error(camera_unavailable)`.
  - *Kamera verweigert / Fehler*: AR.js-Event `camera-error` (Fehlername wird nur intern
    gemappt: `NotAllowedError` → `camera_denied`, sonst `camera_failed`). Das AR.js-eigene
    `#error-popup` wird per CSS ausgeblendet (FR-019).
  - *In-App-Browser*: reine Funktion auf dem User-Agent (`Instagram`, `FBAN`/`FBAV`, `Line/`,
    `TikTok`/`musical_ly`, `Snapchat`, `LinkedInApp`, `GSA` nicht). Nur Hinweis auf dem
    Startscreen, kein Block.
  - *Kein WebGL*: `canvas.getContext('webgl2') || getContext('webgl')` vor dem Laden → Zustand
    `error(no_webgl)` mit Linkseite.
  - *Kein Marker*: 15 s im Zustand `searching` → Hinweis-Overlay mit Tipps + Link zur Linkseite.
- **Rationale**: Jeder Fall endet in einem Zustand mit „Nochmal versuchen" und „Zu den Links"
  (FR-018, max. 2 Tipps).

## R4 – Spielzustand

- **Decision**: Eine reine Zustandsmaschine `logic/state.js` mit `reduce(state, event) → state`.
  Zustände: `intro → loading → searching ⇄ ready → punching → (ready | result)`, plus `error`.
  Details in [data-model.md](./data-model.md). UI und AR lesen nur den Zustand und senden Events.
- **Rationale**: Prinzip VI (keine verstreuten Flags), Prinzip VII (ohne DOM testbar). Behebt
  strukturell Audit T1, T7, T10, T11.
- **Alternatives considered**: XState o. ä. → Abhängigkeit für ~80 Zeilen Logik nicht nötig.

## R5 – Score aus der Wischbewegung (ohne Zufall)

- **Decision**: `logic/score.js`: `punchPower({dy, dtMs})` mit `v = dy / max(dtMs, 16)` (px/ms),
  `dy` normiert auf Bildschirmhöhe; Ergebnis `round(80 + clamp(v/3.2, 0, 1) * 919)`, Bereich
  80–999. Ein Wisch zählt ab `dy ≥ 60 px` nach oben. Tippen (`dy < 25`) ist kein Schlag → Hinweis.
  Gesamtscore = Summe der 3 Schläge (max. 2997).
- **Rationale**: FR-007 (gleiche Bewegung → gleicher Wert). Übernimmt die Prototyp-Formel ohne
  `Math.random` (Audit T8). Normierung auf Bildschirmhöhe gleicht Gerätegrössen aus.
- **Alternatives considered**: Timing-Balken aus dem Audit → mehr Können, aber zusätzliche
  UI/Erklärung; für den Prototyp zurückgestellt.

## R6 – Schlag trotz kurz verlorenem Marker

- **Decision**: `logic/state.js` merkt sich `markerLastSeenAt`. Der Treffer (bei 50 % der
  Animation, ~110 ms) zählt, wenn `now − markerLastSeenAt ≤ 1000 ms` (FR-009). Ein Wisch ohne
  Marker in dieser Zeit → Hinweis „Marker anvisieren", kein Versuch verbraucht.
- **Rationale**: Wischen bewegt das Handy weniger als Schütteln, trotzdem kann AR.js einzelne
  Frames verlieren (Audit T6).

## R7 – Forced Loss und Sprüche

- **Decision**: `logic/verdict.js`: Fazit konstant „Du musst noch trainieren!". Zusatzsatz nach
  Gesamtscore in 4 Stufen (Grenzen 900 / 1600 / 2300), Texte als Platzhalter bis zur Freigabe:
  - < 900: „Der Sack hat kaum gemerkt, dass du da warst."
  - < 1600: „Nicht schlecht. Pascal sieht trotzdem Arbeit."
  - < 2300: „Da steckt Power drin. Jetzt fehlt die Technik."
  - ≥ 2300: „Respekt. Aber Kraft ohne Technik ist nur Wind."
- **Rationale**: FR-012/013, Prinzip III. Kein Text über Körper, Geschlecht, Alter.

## R8 – Wiederverwendung aus `prototype-ar`

| Baustein | Quelle (`index.html` im Tag) | Ziel | Änderung |
|---|---|---|---|
| Pendelphysik | `:197–200` | `logic/physics.js` (rein, testbar) | als `stepPendulum(s, dt)` |
| Punch-Sound, Whoosh | `:213–229` | `ui/audio.js` | Filter fix auf „Sack" |
| Handschuh-Animation (Treffer bei 50 %) | `:175–195` | `ar/punch-game.js` | Markenfarben, Callback statt Global |
| Wisch-Erkennung links/rechts | `:247–254` | `ui/input.js` + `logic/score.js` | ohne Zufall, ignoriert in Overlays |
| Boxsack-Modell | `:61–88` | `ar/punch-game.js` | Petrol/Schwarz, Logo-Textur |
| Resize-Workaround | `:15–20` | `ar/loader.js` | unverändert (bekanntes AR.js-Verhalten) |

**Entfernt**: Boxautomat, Ständer/„Marker liegt flach", Schütteln/DeviceMotion, Einstellungs-Leiste,
30s-Modus, Blitz/Glow, `gyro-version.html`, `qr.html`, `vendor/three.module.min.js` (bleiben im
Tag `prototype-ar` erhalten).

## R9 – Tests ohne Toolchain

- **Decision**: Node.js eingebauter Test-Runner (`node --test`, Node ≥ 20; lokal v24). Minimales
  `package.json` nur mit `"type": "module"` und `"scripts": {"test": "node --test"}`, **keine
  Abhängigkeiten**. Getestet werden alle Module in `src/logic/`.
- **Rationale**: Keine Build-Pflicht (Prinzip V), trotzdem automatisierte Tests (Prinzip VII).
- **Alternatives considered**: Vitest/Jest → npm-Abhängigkeiten ohne Mehrwert für reine Funktionen.

## R10 – Messung (P3, schlank)

- **Decision**: `logic/track.js` erzeugt Ereignisobjekte (rein, testbar); `ui/track-sink.js`
  sendet sie per `navigator.sendBeacon` an einen konfigurierbaren Endpunkt. **Standard: kein
  Endpunkt** → Ausgabe nur in der Konsole. Kein Cookie, keine IDs; Ereignisse nutzen keinen Speicher
  (der lokale Rekord aus R14 ist davon getrennt und wird nie gesendet).
- **Rationale**: Ereignisse sind definiert (Vertrag in `contracts/events.md`), das Tool
  (z. B. Plausible, Umami) wählt Jeremy später, ohne Codeänderung ausser Konfiguration.

## R11 – Schrift, Logo, Abhängigkeiten zur Laufzeit

- **Decision**: Anton (SIL OFL) als `woff2` in `vendor/fonts/` mit `font-display: swap`; Fallback
  `Impact, 'Arial Narrow Bold', sans-serif`. qrcodejs 1.0.0 nach `vendor/qrcode.min.js` (bisher
  CDN). Logo: Platzhalter-Schriftzug „BLEU GYM" in Anton, bis Jeremy die Logo-Datei (SVG/PNG)
  liefert; die Sack-Textur nimmt dann das Bild.
- **Rationale**: Prinzip IV/V (kein CDN-Zwang, Marke).

## R12 – Ladebudget

- **Decision**:
  - *Startscreen kritisch*: `index.html` + `styles/app.css` + `src/main.js` mit Logikmodulen
    + Anton ≤ **60 KB gzip**, ohne AR. Ziel < 1,5 s auf „Fast 4G" (SC-002).
  - *AR-Paket*: aframe (≈ 444 KB gzip) + aframe-ar (≈ 614 KB gzip) ≈ 1,06 MB, im Hintergrund
    nach dem ersten Paint. „Start" zeigt einen Ladezustand, falls noch nicht fertig.
- **Rationale**: Bewusster Kompromiss aus R1; die schwere Last blockiert nicht mehr den Einstieg.

## R13 – Deployment

- **Decision**: Die Seite liegt im Repo-Wurzelverzeichnis (statisch, relative Pfade). Wohin
  veröffentlicht wird (bestehendes Repo `jcolameo/bleugym-punch` via Pages oder neues Repo), ist
  ein Schritt nach der Umsetzung und braucht Jeremys Freigabe. `dist/` wird nicht mehr benutzt.

## R14 – Zeitrunde, bester Schlag, Rekord (Änderung 05.12.2026)

- **Decision**: Runde startet mit dem ersten akzeptierten Wisch (`round.startedAt`), endet bei
  `ROUND_MS = 15000` oder `MAX_PUNCHES = 10`. Ende wird in `TICK` (ready/searching) und nach jedem
  `IMPACT` geprüft; ein Schlag, dessen Treffer nach Ablauf kommt, zählt noch (fair, max. ~110 ms).
  Timer läuft weiter, wenn der Marker verloren geht. Fazit-Stufen nach Gesamtscore neu:
  < 1500 / < 3000 / < 5000 / ≥ 5000.
- **Rekord**: höchster Gesamtscore, `localStorage['bleugym-punch:record']`, Lesen/Schreiben in
  try/catch (privates Surfen → nur für den Besuch). Die Logik (`newRecord`) ist rein in `state.js`;
  `main.js` liest beim Start und schreibt nur bei neuem Rekord.
- **Rationale**: Jeremys Wunsch nach mehr Versuchen + Score-System; Zeitlimit hält die Journey kurz
  (≈ 15 s Spiel + Ergebnis).
- **Alternatives considered**: 5 oder 10 feste Schläge (weniger Spannung), Online-Bestenliste
  (Backend, Datenschutz – Constitution VI).
