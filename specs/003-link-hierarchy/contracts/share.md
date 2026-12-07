# Contract: „Highscore teilen"

**Feature**: `003-link-hierarchy` | **Ort**: `#result`, unterhalb der vier Links

## Reine Funktionen (`src/logic/share.js`)

```js
shareText(record)        // → "Mein Highscore bei BLEU GYM Punch: 6'305 Punkte. Schaffst du mehr?"
publicUrl(href)          // → "https://host/pfad/" ohne search und hash
```

| Eingabe | Ausgabe |
|---|---|
| `shareText(6305)` | `Mein Highscore bei BLEU GYM Punch: 6'305 Punkte. Schaffst du mehr?` |
| `shareText(0)` | `Mein Highscore bei BLEU GYM Punch: 0 Punkte. Schaffst du mehr?` |
| `shareText(-5)` / `NaN` | wie `0` (nie negativ, nie `NaN`) |
| `publicUrl('https://h/p/?src=shirt&debug=1#x')` | `https://h/p/` |
| `publicUrl('https://h/p')` | `https://h/p` |

Formatierung mit `Intl.NumberFormat('de-CH')`; kein `Math.random`, keine Zeit, kein DOM.

## Ablauf im Browser (`src/main.js`)

1. Tipp auf `#share` → `text = shareText(state.session.record)`, `url = publicUrl(location.href)`.
2. `navigator.share({ title: 'BLEU GYM Punch', text, url })`.
3. `AbortError` → nichts weiter tun; Ergebnis bleibt sichtbar.
4. Kein `share` oder anderer Fehler → `navigator.clipboard.writeText(text + ' ' + url)`;
   bei Erfolg Button-Text „Kopiert ✓".
5. Clipboard-Fehler → `#share-text` mit `text + ' ' + url` füllen und sichtbar machen
   (markierbar, `user-select: text`).

## Regeln

| # | Regel | Prüfung |
|---|---|---|
| S1 | Aktion nur auf `#result`, nie auf `#links` | US3-4 |
| S2 | Auch ohne neuen Rekord verfügbar; geteilt wird `session.record` | US3-1, SC-004 |
| S3 | Kein automatisches Teilen, kein Teilen beim Screenaufbau | FR-006 |
| S4 | Geteilte URL ohne `src`, `ar`, `debug` oder andere Query-Parameter | FR-006 |
| S5 | Abbruch lässt den Ergebnisbildschirm unverändert | US3-4 |
| S6 | Button ist visuell sekundär (`btn-text`), nicht primär | FR-006 |
