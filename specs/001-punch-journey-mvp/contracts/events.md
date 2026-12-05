# Contract: Anonyme Ereignisse

Jedes Ereignis ist ein flaches Objekt. Keine IDs, keine Cookies, kein Speicher im Browser,
keine Kamera- oder Gerätedaten ausser grobem Gerätetyp.

```json
{ "name": "punch", "src": "poster", "device": "ios", "props": { "n": 2, "bucket": "500-749" } }
```

| Feld | Werte |
|---|---|
| `name` | siehe Tabelle |
| `src` | aus URL (siehe [url-and-links.md](./url-and-links.md)) |
| `device` | `ios` \| `android` \| `other` |
| `props` | je Ereignis, nur die unten genannten Schlüssel |

| `name` | Auslöser | `props` |
|---|---|---|
| `page_view` | Seite geladen | `{ inApp: boolean }` |
| `start` | „Start" getippt | — |
| `camera_ok` | Kamera läuft | — |
| `marker_found` | erster Marker-Fund der Runde | `{ ms }` (Zeit seit `camera_ok`, auf 500 ms gerundet) |
| `punch` | gezählter Schlag | `{ n: 1–10, bucket }` (`0-249`, `250-499`, `500-749`, `750-999`) |
| `result` | Ergebnis angezeigt | `{ tier: 1–4, punches: 1–10, newRecord: boolean }` |
| `link_click` | Link getippt | `{ target: probetraining\|instagram\|website\|shop, from: result\|links }` |
| `replay` | „Nochmal" | `{ round }` (2, 3, …) |
| `error` | Fehlerzustand | `{ kind }` (siehe data-model `error`) |

## Versand

- Ohne konfigurierten Endpunkt (`config.analyticsEndpoint = null`, Standard): nur `console.debug`.
- Mit Endpunkt: `navigator.sendBeacon(endpoint, JSON.stringify(event))`; Fehler werden
  verschluckt, das Spiel läuft immer weiter.
