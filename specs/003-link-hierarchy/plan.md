# Implementation Plan: Hierarchie der weiterführenden Links

**Branch**: `001-punch-journey-mvp` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-link-hierarchy/spec.md`

## Summary

Die vier weiterführenden Links bekommen eine klare Reihenfolge und Gewichtung: Probetraining
zuerst und als einziger primärer Button, danach Shop, Webseite und Instagram in einheitlichem
Sekundärstil. Beide Oberflächen (Ergebnis und Linkseite nach Fehler) rendern dieselbe Liste aus
`src/config.js`. Zusätzlich kommt auf dem Ergebnisbildschirm die Aktion „Highscore teilen" dazu:
Web-Share-Menü des Geräts, sonst Kopieren, sonst markierbarer Text. Die Linkliste wird einspaltig
und kompakt, damit bei 375 × 667 px alle fünf Aktionen ohne Scrollen sichtbar sind. Details:
[research.md](./research.md).

## Technical Context

**Language/Version**: HTML5, CSS, JavaScript (ES2020-Module, ohne Transpiler)

**Primary Dependencies**: keine neuen. Web Share API (`navigator.share`) und Clipboard API sind
Browser-Funktionen mit Fallback; A-Frame/AR.js bleiben unberührt.

**Storage**: unverändert – nur der persönliche Rekord in `localStorage` (`RECORD_KEY`). Kein neuer
gespeicherter Zustand, keine Schema-Migration.

**Testing**: `node --test` (Node ≥ 20) für `src/logic/`; Gerätetest nach
[quickstart.md](./quickstart.md)

**Target Platform**: iOS Safari (aktuell/vorletzt), Android Chrome (aktuell); HTTPS nötig

**Project Type**: statische Web-App (Single Page), GitHub Pages

**Performance Goals**: kein zusätzliches Netzwerkgewicht; Ergebnisbildschirm rendert weiterhin
synchron aus dem vorhandenen Zustand; Startscreen-Budget unverändert (≤ 60 KB gzip kritischer Pfad)

**Constraints**: 375 × 667 px, Standard-Textgrösse: vier Links + „Nochmal" ohne Scrollen; Touch-
Ziele ≥ 44 px; Fokus- und Vorlesereihenfolge = sichtbare Reihenfolge; keine Farben ausserhalb der
CI; kein Glow/Blur/Verlauf

**Scale/Scope**: 2 Screens (`#result`, `#links`), 1 Konfigurationsliste, 1 neues Logikmodul
(`share.js`), CSS-Anpassungen in `styles/app.css`, ~120 Zeilen Code + Tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Prinzip | Vor Research | Nach Design | Beleg |
|---|---|---|---|---|
| I | Journey ist der Massstab | ✅ | ✅ | Nur Schritt 06 (Next Step) und die Teilen-Aktion auf 05 (Result); kein neuer Schritt |
| II | AR im Kern, ohne Sackgasse | ✅ | ✅ | Fehlerweg behält „Zu den Links"; dieselben vier Ziele (FR-004, US2) |
| III | Forced Loss | ✅ | ✅ | Fazit unverändert; Teilen nutzt nur den Rekord, nie eine Gewinnaussage |
| IV | Bleu-Gym-Marke | ✅ | ✅ | Primär = Mint auf Schwarz, Sekundär = Petrol; ein Radius; keine Verläufe (R2) |
| V | Mobile-first & leicht | ✅ | ✅ | Keine neue Bibliothek, kein Netzzuwachs; kompaktes Layout mit Höhenbudget (R3) |
| VI | Einfachheit | ✅ | ✅ | Eine Liste als einzige Quelle, keine Einstellungen, kein Backend, kein Leaderboard |
| VII | Verifikation | ✅ | ✅ | `share.js`/Linkliste rein und mit `node --test` geprüft; Gerätetest dokumentiert |

**Ergebnis**: Bestanden, keine Abweichung, kein Complexity Tracking nötig.

## Project Structure

### Documentation (this feature)

```text
specs/003-link-hierarchy/
├── plan.md              # diese Datei
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── link-hierarchy.md
│   └── share.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks (nicht Teil dieses Plans)
```

### Source Code (repository root)

```text
index.html               # Ergebnis: Links-Nav + „Highscore teilen"; Linkseite unverändert
styles/app.css           # einspaltige Linkliste, kompaktes Ergebnis, Teilen-Text
src/
├── config.js            # LINKS: Reihenfolge, Beschriftung, primary-Flag
├── main.js              # Teilen-Aktion verdrahten (share → clipboard → Text)
├── logic/
│   └── share.js         # NEU: shareText(record), publicUrl(href) – rein, getestet
└── ui/
    └── screens.js       # rendert LINKS mit primärem/sekundärem Stil, Teilen-Text
tests/
└── share.test.js        # NEU: Textformat, URL ohne Parameter, Rekord 0
```

**Structure Decision**: Die bestehende Struktur bleibt. Die Linkliste wird weiterhin an genau einer
Stelle (`src/config.js`) definiert und in beide `<nav class="links">` gerendert. Die Teilen-Logik
kommt als reines Modul nach `src/logic/`, damit Prinzip VII ohne Browser-Testframework erfüllt ist;
die Browser-APIs werden nur in `main.js` aufgerufen.

## Offene Punkte (blockieren die Umsetzung nicht)

- **Teilen-Text**: Wortlaut aus der Spec ist Beispiel; Feinschliff mit Pascal möglich.
- **Gerätetest**: Web Share und Clipboard müssen auf iPhone Safari und Android Chrome einmal real
  geprüft werden (siehe quickstart.md).

## Complexity Tracking

Keine Verstösse gegen die Constitution.
