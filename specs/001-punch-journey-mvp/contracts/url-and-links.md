# Contract: URLs und Links

## Einstieg (QR-Ziel)

```
<BASE>/index.html?src=<platzierung>
<BASE>/?src=<platzierung>
```

- `src`: optional, `[a-z0-9_-]{1,32}`; ungültig oder fehlend → `direkt`.
- Bekannte Werte (frei erweiterbar): `shirt`, `hangtag`, `poster`, `flyer`, `insta`, `test`.
- Weitere Parameter werden ignoriert.

## Marker-Seite

```
<BASE>/marker.html            → QR zeigt <BASE>/?src=test
<BASE>/marker.html?src=poster → QR zeigt <BASE>/?src=poster
```

## Linkseite (Ergebnis und `links`)

Reihenfolge, Beschriftung und Gewichtung sind seit Feature `003-link-hierarchy` fest; alle mit
`target="_blank" rel="noopener"`. Verbindlich ist
[`specs/003-link-hierarchy/contracts/link-hierarchy.md`](../../003-link-hierarchy/contracts/link-hierarchy.md).

| # | Beschriftung | Ziel | Event-Wert `target` | Stil |
|---|---|---|---|---|
| 1 | Gratis Probetraining | https://www.bleugym.ch/probetraining | `probetraining` | primär (`btn-primary`) |
| 2 | Shop | https://www.bleugym.ch/category/all-products | `shop` | sekundär (`btn-link`) |
| 3 | Webseite | https://www.bleugym.ch/ | `website` | sekundär (`btn-link`) |
| 4 | Folge uns auf Instagram | https://www.instagram.com/bleu_gym/ | `instagram` | sekundär (`btn-link`) |
| — | Nochmal | (intern, `REPLAY`/`RETRY`) | — | Textaktion |
| — | Highscore teilen | (intern, Web Share/Clipboard) | — | Textaktion, nur Ergebnis |

Die Links stehen an genau einer Stelle (`src/config.js`).
