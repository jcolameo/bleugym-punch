# Regeln für alle KI-Agenten (Claude Code, Codex, Abacus)

Projekt: **BLEU GYM Punch** – AR-Merch-Erlebnis für Bleu Gym. Sprache: **Deutsch, einfach erklärt.**
Arbeitsbranch: `001-punch-journey-mvp`. Der Branch `main` ist **nur die Website** (GitHub Pages).

## Vor jeder Aufgabe lesen

1. `README.md` – Branches, Befehle, Veröffentlichen
2. `.specify/memory/constitution.md` – Grundregeln (Vorrang vor allem anderen)
3. `specs/001-punch-journey-mvp/tasks.md` – Fortschritt (`[X]` = erledigt)
4. Bei Bedarf: `spec.md`, `plan.md`, `data-model.md`, `device-test.md`, `docs/spike-image-tracking.md`

Arbeitsweise: GitHub Spec Kit. Befehle `/speckit-*` (Claude: `.claude/skills/`, Codex: `.agents/skills/`).

## Festgelegte Entscheidungen (nicht neu diskutieren)

- AR ist Kern, Kamera ist Pflicht, schlanker Prototyp
- Forced Loss: Fazit immer „Du musst noch trainieren!" – nie über Körper, Geschlecht, Alter
- Zeitrunde 15 s / max. 10 Schläge; bester Schlag + Rekord (nur auf dem Gerät gespeichert)
- Linkseite: 4 gleichwertige Buttons (Probetraining, Instagram, Website, Shop); WhatsApp später
- Look: Schwarz, Petrol `#224D52`, Mint `#70DCBE`, Weiss; Schrift Anton; kein Glow/Blur/Verlauf
- Bild-Tracking (MindAR, `?ar=mindar`) mit Boxhandschuh-Motiv funktioniert auf dem iPhone; HIRO ist Übergang

## Regeln

- Spiellogik in `src/logic/` bleibt rein (kein DOM, keine Zeit/Zufall im Inneren) und wird getestet.
- Vor „fertig": `npm test` grün. Ungetestetes ehrlich als **NICHT GETESTET** markieren.
- Erledigte Tasks in `tasks.md` mit `[X]` abhaken.
- **Committen und pushen nur, wenn Jeremy es sagt.**
- **Veröffentlichen** nur über `dist/` wie in der README – nie `specs/`, `tools/`, `docs/`, `.specify/`.
- Nie committen: `*.pem`, `.env*`, `docs/PRODUCT_AUDIT.md`, `dist/`.

## Zusammenarbeit der drei Agenten

Alle arbeiten im selben Ordner. Damit sich niemand überschreibt:

| Agent | Rolle | Darf ändern |
|---|---|---|
| **Claude Code** | Umsetzen (`/speckit-implement`), Hauptentwickler | Code, Tests, Specs |
| **Codex** | Review, zusätzliche Tests, zweite Meinung (`/speckit-analyze`, Code-Review) | `tests/`; Code nur nach Absprache |
| **Abacus** | Recherche, Texte (Sprüche, UI-Texte), Design-Ideen | nur Vorschläge im Chat oder `docs/` |

- **Nie zwei Agenten gleichzeitig an denselben Dateien.** Vor dem Start `git status` prüfen; sind fremde
  Änderungen offen, nachfragen statt überschreiben.
- Sollen zwei Agenten parallel **Code** ändern, bekommt der zweite einen eigenen Arbeitsordner:
  `git worktree add ../bleugym-codex -b codex/<aufgabe>` – später zusammenführen.
