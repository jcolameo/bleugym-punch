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

Reihenfolge und Beschriftung sind fest; alle mit `target="_blank" rel="noopener"`.

| # | Beschriftung | Ziel | Event-Wert `target` |
|---|---|---|---|
| 1 | Gratis-Probetraining | https://www.bleugym.ch/probetraining | `probetraining` |
| 2 | Instagram | https://www.instagram.com/bleu_gym/ | `instagram` |
| 3 | Website | https://www.bleugym.ch/ | `website` |
| 4 | Shop | https://www.bleugym.ch/category/all-products | `shop` |
| — | Nochmal | (intern, `REPLAY`/`RETRY`) | — |

Die Links stehen an genau einer Stelle (`src/config.js`).
