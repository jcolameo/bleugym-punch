# Contract: Logik-Module (`src/logic/`)

Reine ES-Module ohne DOM, ohne A-Frame, ohne `Date.now()`/`Math.random()` im Inneren (Zeit wird
als Argument übergeben). Alle sind mit `node --test` getestet.

| Modul | Export | Signatur | Zweck |
|---|---|---|---|
| `state.js` | `initialState` | `(session) → State` | Startzustand `intro` |
| | `reduce` | `(State, Event) → State` | Übergänge laut [data-model.md](../data-model.md) |
| `score.js` | `classifyGesture` | `({dx, dy, dtMs, startX, width}) → {type:'swipe'\|'tap'\|'none', side}` | Wisch vs. Tipp |
| | `punchPower` | `({dy, dtMs, height}) → 80..999` | deterministisch |
| | `bucket` | `(power) → string` | für Events |
| `verdict.js` | `verdict` | `(total) → {headline, tier, line}` | Forced Loss + Stufe |
| `physics.js` | `stepPendulum` | `(s, dt) → s` | Sack-Schwung |
| | `applyImpulse` | `(s, power, side, dirX, dirZ) → s` | Treffer |
| `env.js` | `isInAppBrowser` | `(userAgent) → boolean` | Hinweis Startscreen |
| | `deviceType` | `(userAgent) → 'ios'\|'android'\|'other'` | Events |
| | `parseSrc` | `(search) → string` | `?src=` |
| `track.js` | `makeEvent` | `(name, ctx, props) → Event\|null` | validiert gegen [events.md](./events.md) |

Events an `reduce`: `START`, `CAMERA_READY`, `CAMERA_ERROR{kind}`, `MARKER_FOUND{now}`,
`MARKER_LOST{now}`, `TICK{now}`, `SWIPE{power, side, now}`, `TAP`, `IMPACT{now}`, `REPLAY`,
`RETRY`, `SHOW_LINKS`.
