# Data Model: BLEU GYM Punch – Journey-MVP

Alles lebt nur im Speicher der laufenden Seite. Nichts wird gespeichert oder an Server gesendet,
ausser anonymen Ereignissen (siehe [contracts/events.md](./contracts/events.md)).

## Session

| Feld | Typ | Regel |
|---|---|---|
| `src` | string | aus `?src=`, nur `[a-z0-9_-]{1,32}`, sonst `direkt` |
| `inAppBrowser` | boolean | aus User-Agent (research R3) |
| `bestTotal` | number | höchster Gesamtscore dieser Sitzung, Start 0 |
| `hintShown` | boolean | Wisch-Geste schon gezeigt (FR-010) |

## Round

| Feld | Typ | Regel |
|---|---|---|
| `punches` | Punch[] | Länge 0–3, nie mehr als 3 (FR-005) |
| `total` | number | Summe `punches[].power` |

## Punch

| Feld | Typ | Regel |
|---|---|---|
| `n` | 1 \| 2 \| 3 | fortlaufend |
| `side` | `'left'` \| `'right'` | Wisch-Startpunkt links/rechts der Bildschirmmitte |
| `power` | number | 80–999, deterministisch aus Wischbewegung (research R5) |

## Verdict

| Feld | Typ | Regel |
|---|---|---|
| `headline` | string | immer „Du musst noch trainieren!" |
| `tier` | 1–4 | aus `total`: <900 / <1600 / <2300 / ≥2300 |
| `line` | string | Zusatzsatz zur Stufe (research R7) |

## Game State (Zustandsmaschine)

`state = { phase, error?, round, session, markerVisible, markerLastSeenAt, searchingSince,
pendingPunch? }`

### Phasen

| Phase | Bedeutung | Sichtbar |
|---|---|---|
| `intro` | Startscreen | Logo, Satz, „Start", ggf. In-App-Hinweis |
| `loading` | Start getippt, AR lädt/Kamera wird angefragt | Ladezustand |
| `searching` | Kamera läuft, Marker nicht sichtbar | Kamerabild, „Marker anvisieren" |
| `ready` | Marker sichtbar (oder ≤ 1 s weg), wartet auf Wisch | Sack, Handschuhe, „n/3", ggf. Geste |
| `punching` | Animation läuft, Eingaben ignoriert | Schlag |
| `result` | 3 Schläge fertig | Score, Fazit, 4 Links, „Nochmal" |
| `error` | `camera_denied` \| `camera_failed` \| `camera_unavailable` \| `no_webgl` \| `no_marker` | Erklärung, „Nochmal versuchen", „Zu den Links" |
| `links` | Linkseite direkt (aus `error`) | 4 Links, „Nochmal versuchen" |

### Übergänge

| Von | Event | Nach | Bedingung / Wirkung |
|---|---|---|---|
| `intro` | `START` | `loading` | — ; wenn kein WebGL → `error(no_webgl)` |
| `loading` | `CAMERA_READY` | `searching` | `searchingSince = now` |
| `loading` | `CAMERA_ERROR(kind)` | `error(kind)` | — |
| `searching` | `MARKER_FOUND` | `ready` | `markerLastSeenAt = now` |
| `searching` | `TICK` | `error(no_marker)` | `now − searchingSince ≥ 15 000 ms` |
| `ready` | `MARKER_LOST` | `ready` | nur `markerVisible = false` |
| `ready` | `TICK` | `searching` | `!markerVisible && now − markerLastSeenAt > 1000` |
| `ready` | `SWIPE(power, side)` | `punching` | `pendingPunch = {power, side}` |
| `ready` | `TAP` | `ready` | Hinweis „Nach oben wischen" (kein Zustand) |
| `punching` | `IMPACT` | `ready` / `result` | zählt, wenn Marker ≤ 1000 ms gesehen; sonst kein Versuch verbraucht; nach 3. → `result`, `bestTotal` aktualisieren |
| `result` | `REPLAY` | `searching`/`ready` | neue Round, keine neue Kamera-Anfrage |
| `error(no_marker)` | `RETRY` | `searching` | `searchingSince = now` |
| `error(camera_*)`, `error(no_webgl)` | `RETRY` | `intro` | Seite neu laden (Kamera-Erlaubnis neu anfragen) |
| `error(*)` | `SHOW_LINKS` | `links` | — |
| `links` | `RETRY` | wie `error` vorher | — |
| jede | `MARKER_FOUND/LOST` | gleich | aktualisiert `markerVisible`, `markerLastSeenAt` |

Ungültige Events in einer Phase ändern den Zustand nicht (z. B. `SWIPE` in `result`, FR-011).
