# Data Model: Hierarchie der weiterführenden Links

**Feature**: `003-link-hierarchy` | **Datum**: 2026-12-07

Dieses Feature speichert nichts Neues. Es ändert die Reihenfolge und Darstellung einer
bestehenden Konfigurationsliste und leitet aus dem vorhandenen Rekord einen Teilen-Text ab.
`SCHEMA_VERSION` und der `localStorage`-Inhalt bleiben unverändert.

## Entität: Link (`LINKS`-Eintrag, `src/config.js`)

| Feld | Typ | Regel |
|---|---|---|
| `label` | string | Exakt der Text aus FR-001; keine Kürzung im UI |
| `url` | string | HTTPS-Ziel aus FR-001; öffnet in neuem Tab (`target="_blank"`, `rel="noopener"`) |
| `target` | string | Ereigniswert für Analytics: `probetraining`, `shop`, `website`, `instagram` |
| `primary` | boolean, optional | Genau ein Eintrag hat `true`; fehlt es, ist der Link sekundär |

**Reihenfolge (verbindlich, Array-Reihenfolge = DOM-Reihenfolge = Fokusreihenfolge):**

| Position | `label` | `url` | `target` | `primary` |
|---|---|---|---|---|
| 1 | Gratis Probetraining | `https://www.bleugym.ch/probetraining` | `probetraining` | `true` |
| 2 | Shop | `https://www.bleugym.ch/category/all-products` | `shop` | – |
| 3 | Webseite | `https://www.bleugym.ch/` | `website` | – |
| 4 | Folge uns auf Instagram | `https://www.instagram.com/bleu_gym/` | `instagram` | – |

**Validierung**

- Genau ein Eintrag mit `primary: true` (SC-001).
- Vier Einträge, keine Duplikate bei `target` oder `url`.
- Beide `<nav class="links">` erhalten dieselbe Liste in derselben Reihenfolge.
- Instagram übergibt keine Spielwerte: die URL enthält keinen Score und keinen Rekord.

## Entität: Teilen-Text (abgeleitet, nicht gespeichert)

| Feld | Typ | Regel |
|---|---|---|
| `record` | number | Angezeigter persönlicher Rekord (`session.record`), ≥ 0 |
| `url` | string | `origin + pathname`, ohne `search` und `hash` |
| `text` | string | `Mein Highscore bei BLEU GYM Punch: <record> Punkte. Schaffst du mehr?` |

**Formatierung**: Tausender mit Schweizer Apostroph (`6'305`), über
`Intl.NumberFormat('de-CH')`. `record = 0` ergibt `0 Punkte` (kein Sonderfall, keine Division).

**Zustände der Teilen-Aktion**

```text
idle ──Tipp──► share (navigator.share)
                 ├─ Erfolg/Abbruch ──► idle (Ergebnis bleibt sichtbar)
                 └─ nicht verfügbar/Fehler ──► clipboard
                                                ├─ Erfolg ──► „Kopiert ✓" (idle)
                                                └─ Fehler ──► text-visible (markierbar)
```

- `text-visible` bleibt bis zum Screenwechsel sichtbar.
- Auf der Linkseite nach einem Fehler existiert keine Teilen-Aktion (US3-Abnahme 4).

## Beziehungen zum bestehenden Zustand

- `session.record` (aus `src/logic/state.js`) ist die einzige Quelle für den geteilten Wert.
- `round.newRecord` beeinflusst die Teilen-Aktion nicht: Teilen ist auch ohne neuen Rekord möglich.
- `phase` bleibt `result`; Teilen löst keinen Phasenwechsel aus.
