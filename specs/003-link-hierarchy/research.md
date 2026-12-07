# Research: Hierarchie der weiterführenden Links

**Feature**: `003-link-hierarchy` | **Datum**: 2026-12-07

Alle offenen Punkte aus dem Technical Context sind hier entschieden. Es bleiben keine
„NEEDS CLARIFICATION" übrig.

## R1 – Eine Liste als einzige Quelle für Reihenfolge und Beschriftung

**Decision**: `src/config.js` bleibt die einzige Definition der Links. Die Einträge erhalten die
endgültige Reihenfolge und Beschriftung aus FR-001 und ein Feld `primary`:

```js
{ label: 'Gratis Probetraining', url: '…/probetraining', target: 'probetraining', primary: true }
{ label: 'Shop',                 url: '…/category/all-products', target: 'shop' }
{ label: 'Webseite',             url: 'https://www.bleugym.ch/', target: 'website' }
{ label: 'Folge uns auf Instagram', url: 'https://www.instagram.com/bleu_gym/', target: 'instagram' }
```

**Rationale**: Ergebnis und Fehlerweg rendern bereits beide aus `LINKS`; damit können die beiden
Oberflächen nicht auseinanderlaufen (SC-001). Die Reihenfolge im Array ist die sichtbare,
die DOM- und die Fokusreihenfolge.

**Alternativen**: Zwei getrennte Listen je Screen (verworfen: Duplikat, Drift-Gefahr); Sortierung
im UI (verworfen: Reihenfolge wäre nicht dort, wo sie entschieden wird).

## R2 – Primärstil nur für das Probetraining

**Decision**: `screens.js` setzt für `primary: true` die Klassen `btn btn-primary`, für alle
anderen `btn btn-link`. Es gibt keinen weiteren Unterschied (gleiche Höhe, gleicher Radius).

**Rationale**: `btn-primary` ist bereits der Mint-Button der CI und wird auf dem Startscreen
verwendet; `btn-link` ist Petrol. Damit ist genau ein Link hervorgehoben (FR-002) und die
Priorität der übrigen ergibt sich allein aus der Position.

**Alternativen**: Neue Button-Variante (verworfen: unnötige CSS-Fläche); Nummerierung 1–4
(verworfen: wirkt wie eine Rangliste, widerspricht der ruhigen Marke).

## R3 – Einspaltige, kompakte Linkliste mit Höhenbudget

**Decision**: `.links` wird einspaltig (`grid-template-columns: 1fr`), die Links erhalten
`min-height: 44px` (Touch-Ziel) statt fester Höhe, gap 6–8 px. Auf dem Ergebnisbildschirm wird
zusätzlich verdichtet: Score `clamp(56px, 18vw, 88px)`, innere Abstände 8 px, Stats kompakt.
Der Datenschutz-Hinweis (`.small`) darf bei `max-height: 700px` auf dem Ergebnisbildschirm
ausgeblendet werden – er ist keine Aktion.

**Höhenbudget bei 375 × 667 px** (Standard-Textgrösse, ohne Safe-Area):

| Block | Höhe |
|---|---|
| Padding oben/unten | 2 × 16 = 32 |
| Kicker | 17 |
| Score | ~64 |
| Headline (2 Zeilen) | ~60 |
| Spruch (1–2 Zeilen) | 20–40 |
| Stats | 48 |
| 4 Links (4 × 44 + 3 × 6) | 194 |
| „Nochmal" | 44 |
| 8 innere Abstände | 64 |
| **Summe** | **~543–563** |

**Rationale**: 563 px < 667 px, also ohne Scrollen sichtbar (FR-005, SC-003). `min-height` statt
`height` verhindert, dass „Folge uns auf Instagram" bei vergrösserter Schrift abgeschnitten wird.

**Alternativen**: 2×2-Raster behalten (verworfen: Reihenfolge wäre visuell nicht eindeutig und
die Höhe reicht nicht); Scrollen erlauben (verworfen: widerspricht FR-005).

## R4 – Teilen über Web Share API mit zwei Rückfallebenen

**Decision**: „Highscore teilen" ruft zuerst `navigator.share({ title, text, url })` auf.
- Erfolg oder Abbruch (`AbortError`): Ergebnis bleibt stehen, keine Fehlermeldung.
- Kein `navigator.share` oder anderer Fehler: `navigator.clipboard.writeText(text + ' ' + url)`,
  Button bestätigt „Kopiert ✓".
- Auch Clipboard nicht verfügbar/erlaubt: derselbe Text erscheint in einem markierbaren
  `<p>`/`<textarea readonly>` und bleibt sichtbar.

**Rationale**: Deckt FR-006 und US3-Abnahme 3 ab, ohne Bibliothek und ohne Backend. Der Text wird
erst im Tipp erzeugt, also nach ausdrücklicher Aktion.

**Alternativen**: Eigenes Share-Sheet (verworfen: unnötig, Geräte-Menü ist erwartet); nur
Clipboard (verworfen: auf iOS ist das Teilen-Menü der natürliche Weg).

## R5 – Öffentlicher Spiellink ohne Parameter

**Decision**: `publicUrl(href)` liefert `origin + pathname` und verwirft `search` und `hash`.
Damit fallen `?src=…`, `?ar=mindar` und `?debug=1` weg.

**Rationale**: FR-006 verlangt den öffentlichen Spiellink ohne Quellen- oder Debug-Parameter.
`src` ist eine interne Platzierung, `debug` eine Spike-Anzeige; beide gehören nicht in geteilte
Links.

**Alternativen**: `location.href` unverändert (verworfen: leakt Parameter); feste Konstante
(verworfen: bricht bei anderem Host/Unterpfad, z. B. GitHub Pages).

## R6 – Reihenfolge für Auge, Tastatur und Vorlesen

**Decision**: Keine `tabindex`-Werte, keine CSS-`order`-Umstellung. Die Links stehen in der
Zielreihenfolge im DOM, das Layout ist einspaltig. Der Fokus beim Screenwechsel bleibt auf der
Überschrift (bestehendes Verhalten), nicht auf dem Primärlink.

**Rationale**: DOM-Reihenfolge = visuelle Reihenfolge = Fokusreihenfolge (FR-005, Randfälle).
Die Überschrift zu fokussieren verhindert, dass der Primärlink wie vorausgewählt wirkt.

**Alternativen**: `order` im Grid (verworfen: bricht die Fokusreihenfolge); Fokus auf den ersten
Link (verworfen: suggeriert eine Vorauswahl).

## R7 – Keine neue Abhängigkeit, kein neuer Speicher

**Decision**: Web Share, Clipboard und `Intl.NumberFormat` sind Browser-Standards. Der Rekord wird
weiterhin nur gelesen (`session.record`), nicht neu gespeichert. `share.js` ist rein: es bekommt
Zahl und URL und gibt Strings zurück.

**Rationale**: Prinzip V und VI; keine Änderung an `SCHEMA_VERSION` oder `data-model.md` von 001.

**Alternativen**: Share-Bibliothek (verworfen: Gewicht und Wartung); Rekord im Share-Link
(verworfen: personenbezogene Leistungsdaten in einer URL).
