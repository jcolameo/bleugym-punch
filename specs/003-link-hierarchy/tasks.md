---
description: "Task list for Hierarchie der weiterführenden Links"
---

# Tasks: Hierarchie der weiterführenden Links

**Input**: Design documents from `specs/003-link-hierarchy/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Ja, für das neue reine Modul `src/logic/share.js` und für die Linkliste
(Constitution VII, plan.md → Testing). Tests zuerst schreiben, rot sehen, dann implementieren.
Alles, was Browser-API, Layout oder Gerät betrifft, wird per `quickstart.md` geprüft und im
Gerätetest als **NICHT GETESTET** markiert, solange es nicht real geprüft wurde.

**Organization**: Nach User Stories gruppiert. Reihenfolge: US1 (P1) → US2 (P2) → US3 (P3).
Die gemeinsame Linkliste (Reihenfolge, Beschriftung, Primärstil) liegt in der Foundational-Phase,
weil US1 und US2 sie beide brauchen.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: parallel möglich (andere Datei, keine offene Abhängigkeit)
- **[Story]**: zugehörige User Story (US1–US3)

## Path Conventions

Statische Web-App im Repo-Wurzelverzeichnis: `index.html`, `styles/`, `src/`, `tests/`
(siehe plan.md → Project Structure).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Arbeitsstand sichern, Ausgangslage messen

- [X] T001 Branch `001-punch-journey-mvp` und `git status` prüfen; keine fremden offenen Änderungen überschreiben (AGENTS.md → Zusammenarbeit)
- [X] T002 [P] Ausgangslage festhalten: `node --test` läuft grün (79 Tests) und `src/config.js`, `src/ui/screens.js`, `styles/app.css`, `index.html` sind gelesen (plan.md → Project Structure)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Eine Linkliste als einzige Quelle für Reihenfolge, Beschriftung und Gewichtung –
US1 und US2 rendern beide daraus

**⚠️ CRITICAL**: Keine Story-Arbeit vor Abschluss dieser Phase

- [X] T003 [P] Test `tests/links.test.js`: `LINKS` hat genau 4 Einträge in der Reihenfolge `probetraining`, `shop`, `website`, `instagram`; Beschriftungen exakt `Gratis Probetraining`, `Shop`, `Webseite`, `Folge uns auf Instagram`; URLs exakt aus FR-001; genau ein Eintrag mit `primary === true`; Instagram-URL enthält kein `?` und keinen Score (data-model.md → Entität Link, contracts/link-hierarchy.md L1–L4)
- [X] T004 `src/config.js`: `LINKS` auf die Reihenfolge und Beschriftungen aus FR-001 umstellen, Feld `primary: true` nur beim Probetraining ergänzen, `target`-Werte unverändert lassen (hängt an T003; research R1)
- [X] T005 `src/ui/screens.js`: beim Rendern der `<nav class="links">` für `primary` die Klassen `btn btn-primary`, sonst `btn btn-link` setzen; `target="_blank"` und `rel="noopener"` bleiben; kein `tabindex`, kein `order` (hängt an T004; research R2, R6)
- [X] T006 [P] `styles/app.css`: `.links` einspaltig (`grid-template-columns: 1fr`, `gap: 6px`) und `.links .btn { min-height: 44px; padding: 8px 16px; }`, damit die Höhe aus research R3 (194 px für vier Links) hält und „Folge uns auf Instagram" umbrechen darf statt abgeschnitten zu werden (contracts/link-hierarchy.md L6)

**Checkpoint**: `node --test` grün inkl. `tests/links.test.js`; beide Screens zeigen dieselbe Liste

---

## Phase 3: User Story 1 – Den nächsten Schritt erkennen (Priority: P1) 🎯 MVP

**Goal**: Nach einer Runde ist das Probetraining als Hauptaktion erkennbar, die drei weiteren Links
folgen in ruhigem Sekundärstil, und alle fünf Aktionen passen bei 375 × 667 px ohne Scrollen.

**Independent Test**: Eine Runde spielen und auf dem Ergebnisbildschirm Reihenfolge, Stil, Ziele,
„Nochmal" und die Sichtbarkeit bei 375 × 667 px prüfen (quickstart.md → Abschnitte 3 und 5).

### Implementation for User Story 1

- [X] T007 [US1] `styles/app.css`: Ergebnisbildschirm verdichten – `#result .inner { gap: 8px }`, `#result .score { font-size: clamp(56px, 18vw, 88px) }`, Stats und Badge kompakter; bei `@media (max-height: 700px)` den Hinweis `#result .small` ausblenden (keine Aktion, nur Fussnote) (research R3, FR-005)
- [X] T008 [US1] `styles/app.css`: sicherstellen, dass `.btn-primary` (Mint) und `.btn-link` (Petrol) genau einen primären und drei gleiche sekundäre Links ergeben und kein Glow, Blur oder Verlauf entsteht (contracts/link-hierarchy.md L2, Constitution IV)
- [X] T009 [US1] `index.html`: `#result` prüfen und bei Bedarf die Reihenfolge im `.inner` so belassen, dass `<nav class="links">` vor `#again` steht und `#again` als `btn-text` eine eigene Spielaktion bleibt (contracts/link-hierarchy.md L8, FR-004)
- [X] T010 [US1] Ergebnisbildschirm bei 375 × 667 px und Standard-Textgrösse prüfen: vier Links und „Nochmal" ohne Scrollen sichtbar und antippbar; Fokusreihenfolge Probetraining → Shop → Webseite → Instagram → Nochmal; Ergebnis in `specs/003-link-hierarchy/quickstart.md` (Abschnitt 5, SC-003)

**Checkpoint**: US1 ist ohne US2/US3 vollständig bedienbar und prüfbar

---

## Phase 4: User Story 2 – Auch nach einem AR-Fehler weiterkommen (Priority: P2)

**Goal**: Der Fehlerweg zeigt dieselben vier Ziele in derselben Reihenfolge und Gewichtung.

**Independent Test**: Kamera verweigern, „Zu den Links" antippen und die Liste mit dem
Ergebnisbildschirm vergleichen (quickstart.md → Abschnitt 4).

### Implementation for User Story 2

- [X] T011 [US2] `src/ui/screens.js`: prüfen, dass `#links` dieselbe `LINKS`-Liste über denselben Renderpfad erhält und `from` weiterhin `links` ist; keine Teilen-Aktion auf diesem Screen einbauen (contracts/link-hierarchy.md L9, contracts/share.md S1)
- [X] T012 [US2] `index.html`: `#links` unverändert lassen und sicherstellen, dass „Nochmal versuchen" (`#links-retry`) und der Weg über `#to-links` erhalten bleiben (FR-004, Constitution II)
- [X] T013 [US2] Fehlerweg bei 375 × 667 px prüfen: Probetraining steht an erster Stelle und ist primär, die vier Ziele stimmen mit dem Ergebnisbildschirm überein; Ergebnis in `specs/003-link-hierarchy/quickstart.md` (Abschnitt 4, SC-001)

**Checkpoint**: US1 und US2 zeigen identische Listen; nur die Teilen-Aktion unterscheidet sie

---

## Phase 5: User Story 3 – Den persönlichen Highscore teilen (Priority: P3)

**Goal**: „Highscore teilen" teilt den angezeigten Rekord mit dem öffentlichen Spiellink – über das
Geräte-Menü, sonst per Kopieren, sonst als markierbaren Text.

**Independent Test**: Runde mit einem Score unter dem Rekord spielen, „Highscore teilen" antippen und
Text, URL sowie die beiden Rückfallebenen prüfen (quickstart.md → Abschnitte 3 und 6).

### Tests for User Story 3 ⚠️

> **NOTE: Zuerst schreiben, rot sehen, dann implementieren**

- [X] T014 [P] [US3] Test `tests/share.test.js`: `shareText(6305)` ergibt `Mein Highscore bei BLEU GYM Punch: 6'305 Punkte. Schaffst du mehr?`; `shareText(0)` ergibt `0 Punkte`; negative Werte und `NaN` wie `0`; `publicUrl('https://h/p/?src=shirt&debug=1#x')` ergibt `https://h/p/`; `publicUrl('https://h/p')` bleibt `https://h/p` (contracts/share.md → Reine Funktionen, SC-004)

### Implementation for User Story 3

- [X] T015 [US3] `src/logic/share.js` anlegen: `shareText(record)` mit `Intl.NumberFormat('de-CH')` und `publicUrl(href)` über `origin + pathname`; rein, ohne DOM, Zeit oder Zufall (hängt an T014; research R5, R7)
- [X] T016 [US3] `index.html`: in `#result` unterhalb von `<nav class="links">` den Button `<button class="btn-text" id="share" type="button">Highscore teilen</button>` und darunter `<p class="share-text" id="share-text" hidden></p>` ergänzen (contracts/share.md S6, data-model.md → Zustände)
- [X] T017 [US3] `src/main.js`: Tipp auf `#share` → `shareText(state.session.record)` und `publicUrl(location.href)`; `navigator.share({ title: 'BLEU GYM Punch', text, url })`; `AbortError` still ignorieren; sonst `navigator.clipboard.writeText(text + ' ' + url)` mit Button-Text „Kopiert ✓"; bei Clipboard-Fehler `#share-text` füllen und sichtbar machen (hängt an T015, T016; contracts/share.md → Ablauf)
- [X] T018 [US3] `styles/app.css`: `.share-text` markierbar (`user-select: text`), 14 px, `word-break: break-word`, ohne neue Farbe; `#share` bleibt `btn-text` und damit visuell sekundär (contracts/share.md S6, Constitution IV)
- [ ] T019 [US3] Teilen auf dem Gerät prüfen: Text enthält den angezeigten Rekord, URL ohne `src`/`ar`/`debug`, Abbruch lässt das Ergebnis stehen, Kopieren und markierbarer Text liefern denselben Inhalt (quickstart.md → Abschnitte 3 und 6, SC-004) — **NICHT GETESTET**, braucht iPhone/Android

**Checkpoint**: Alle drei Stories funktionieren unabhängig; US3 ergänzt US1, ohne US2 zu verändern

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Dokumente nachziehen und Gesamtstand prüfen

- [X] T020 [P] `specs/001-punch-journey-mvp/contracts/url-and-links.md`: Reihenfolge, Beschriftungen und Primärlink auf den Stand von `003` verweisen, damit die alte Gleichgewichtung nicht mehr gilt (spec.md → Annahmen und Abgrenzung)
- [X] T021 [P] `specs/001-punch-journey-mvp/device-test.md`: Prüfpunkte für Teilen-Menü, Clipboard-Rückfall und 375 × 667 px ergänzen (quickstart.md → Abschnitt 7)
- [X] T022 `node --test` vollständig grün laufen lassen und Ergebnis in `specs/003-link-hierarchy/tasks.md` notieren (Constitution VII, Gate vor dem Merge)
- [X] T023 `specs/003-link-hierarchy/quickstart.md` einmal ganz durchgehen und ungetestete Punkte als **NICHT GETESTET** markieren (Constitution VII)
- [X] T024 Erledigte Tasks in `specs/003-link-hierarchy/tasks.md` mit `[X]` abhaken; nicht committen und nicht pushen (AGENTS.md)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: keine Abhängigkeiten, startet sofort
- **Foundational (Phase 2)**: hängt an Setup; blockiert US1, US2 und US3
- **US1 (Phase 3)**: hängt an Foundational; keine Abhängigkeit zu US2/US3
- **US2 (Phase 4)**: hängt an Foundational; prüft denselben Renderpfad wie US1
- **US3 (Phase 5)**: hängt an Foundational und an der Position von `#again` aus US1 (T009)
- **Polish (Phase 6)**: hängt an allen gewünschten Stories

### User Story Dependencies

- **US1 (P1)**: nach Phase 2 allein lieferbar (MVP)
- **US2 (P2)**: nach Phase 2 allein prüfbar, weil die Liste aus Phase 2 kommt
- **US3 (P3)**: braucht die fertige Ergebnisstruktur aus US1, sonst unabhängig

### Within Each User Story

- Tests zuerst schreiben und rot sehen (T003, T014)
- Konfiguration vor Rendering (T004 → T005)
- Rendering vor Layout-Feinschliff (T005 → T007)
- Implementierung vor Geräteprüfung (T015–T018 → T019)

### Parallel Opportunities

- T002 parallel zu T001
- T003 parallel zu T006 (verschiedene Dateien)
- T007 und T008 betreffen beide `styles/app.css` → nacheinander, nicht parallel
- T014 parallel zu T016 (verschiedene Dateien)
- T020 und T021 parallel (verschiedene Dateien)

---

## Parallel Example: User Story 3

```bash
# Test und Markup gleichzeitig vorbereiten:
Task: "Test tests/share.test.js schreiben (T014)"
Task: "index.html: #share und #share-text ergänzen (T016)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup
2. Phase 2: Foundational (blockiert alles)
3. Phase 3: US1
4. **STOP und prüfen**: Ergebnisbildschirm bei 375 × 667 px (T010)
5. Demo möglich, ohne Teilen und ohne Fehlerweg-Prüfung

### Incremental Delivery

1. Setup + Foundational → beide Screens zeigen die neue Liste
2. US1 → Ergebnisbildschirm verdichtet und geprüft → Demo (MVP)
3. US2 → Fehlerweg geprüft → Demo
4. US3 → Teilen mit Rückfallebenen → Demo
5. Polish → Dokumente und Gesamttest

### Parallel Team Strategy

Bei zwei Agenten (AGENTS.md): Claude Code setzt T003–T019 um, Codex prüft danach T010, T013, T019
und T022 und darf nur `tests/` ergänzen. Niemals gleichzeitig dieselbe Datei ändern.

---

## Notes

- [P] = andere Datei, keine offene Abhängigkeit
- [Story] verbindet Task und User Story
- Keine neuen Abhängigkeiten, kein neuer Speicher, `SCHEMA_VERSION` bleibt unverändert
- Committen und pushen nur auf Anweisung von Jeremy
