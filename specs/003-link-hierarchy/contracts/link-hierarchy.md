# Contract: Linkhierarchie auf Ergebnis- und Linkseite

**Feature**: `003-link-hierarchy` | **Gültig für**: `#result` und `#links`

## Markup

Beide Screens enthalten genau ein `<nav class="links" aria-label="Bleu Gym">`. Die Einträge werden
aus `LINKS` erzeugt, nicht im HTML gepflegt.

```html
<a class="btn btn-primary" href="https://www.bleugym.ch/probetraining"
   target="_blank" rel="noopener">Gratis Probetraining</a>
<a class="btn btn-link" href="https://www.bleugym.ch/category/all-products"
   target="_blank" rel="noopener">Shop</a>
<a class="btn btn-link" href="https://www.bleugym.ch/"
   target="_blank" rel="noopener">Webseite</a>
<a class="btn btn-link" href="https://www.instagram.com/bleu_gym/"
   target="_blank" rel="noopener">Folge uns auf Instagram</a>
```

## Regeln

| # | Regel | Prüfung |
|---|---|---|
| L1 | Reihenfolge und Beschriftung exakt wie oben, auf beiden Screens | SC-001 |
| L2 | Genau ein `btn-primary`, drei `btn-link` | SC-001 |
| L3 | Jeder Link `target="_blank"` und `rel="noopener"` | FR-003 |
| L4 | Instagram-URL enthält weder Score noch Rekord noch Query-Parameter | FR-003 |
| L5 | DOM-Reihenfolge = sichtbare Reihenfolge = Fokusreihenfolge; kein `tabindex`, kein CSS-`order` | FR-005 |
| L6 | Touch-Ziel ≥ 44 px; `min-height`, keine feste `height`; Text darf umbrechen | Randfälle |
| L7 | Bei 375 × 667 px sind vier Links + „Nochmal" ohne Scrollen sichtbar | SC-003 |
| L8 | „Nochmal" ist eine eigene Spielaktion (`btn-text`), kein Link | FR-004 |
| L9 | Fehlerweg: „Zu den Links" bleibt erreichbar und zeigt dieselben vier Ziele | US2 |

## Ereignisse

`onLinkClick(target, from)` bleibt bestehen; `from` ist `result` oder `links`. Analytics bleibt
standardmässig `null` (nur Konsole). Es werden keine Spielwerte mitgegeben.
