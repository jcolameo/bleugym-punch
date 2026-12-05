# Quickstart & Validierung: BLEU GYM Punch – Journey-MVP

## Voraussetzungen

- Node.js ≥ 20 (nur für Tests), Python 3 (für `serve.py`)
- iPhone (Safari) und Android-Handy (Chrome) im selben WLAN wie der Laptop
- HIRO-Marker: `marker.html` auf dem Laptop offen oder `vendor/ar/hiro.png` ausgedruckt

## 1. Logik testen

```bash
npm test          # = node --test, keine Installation nötig
```

Erwartet: alle Tests grün (Zustandsmaschine, Score, Fazit, Physik, Umgebung, Events).

## 2. Lokal auf dem Handy starten

```bash
uv run --no-project --python 3.14 serve.py   # HTTPS (TLS 1.3); gibt "Läuft: https://<LAN-IP>:8443" aus
```

Am Laptop `https://<LAN-IP>:8443/marker.html` öffnen, mit dem Handy den QR scannen,
Zertifikatswarnung einmal bestätigen.

## 3. Gerätetest-Szenarien (pro Gerät protokollieren: Gerät, Browser, Ergebnis)

| # | Szenario | Erwartet | Spec |
|---|---|---|---|
| 1 | Seite öffnen | Startscreen sofort, **keine** Kamera-Anfrage | US1-1, FR-002 |
| 2 | „Start" → erlauben → Marker zeigen | Boxsack < 2 s auf dem Marker, Wisch-Geste sichtbar | US1-2/3, SC-003 |
| 3 | 3× nach oben wischen (links und rechts) | Handschuh der Seite schlägt, Sound, Schwung, „1/3"…„3/3" | US1-4/5 |
| 4 | Ergebnis | Score, „Du musst noch trainieren!", Zusatzsatz, 4 Links + Nochmal ohne Scrollen | US1-6 |
| 5 | Jeden der 4 Links tippen | richtige Seite in neuem Tab | FR-015/016 |
| 6 | „Nochmal" | 0/3, keine neue Kamera-Anfrage | US1-8 |
| 7 | Tippen statt wischen | Hinweis „Nach oben wischen", kein Versuch verbraucht | Edge Case |
| 8 | Schnell mehrfach wischen | max. 1 Schlag pro Animation, nie > 3 | FR-011 |
| 9 | Kamera verweigern | Erklärung, „Nochmal versuchen", „Zu den Links"; kein „NotAllowedError" | US2-1/5 |
| 10 | Link in Instagram öffnen | Hinweis „im Browser öffnen", Weiterspielen möglich | US2-2 |
| 11 | 15 s ohne Marker | Tipps + „Zu den Links" | US2-4 |
| 12 | Mit `?src=poster` öffnen | Konsole zeigt Events mit `src: "poster"` | US3 |
| 13 | Stumm geschaltet | Treffer trotzdem sichtbar | Edge Case |

## 4. Ladebudget prüfen

Chrome DevTools → Network → „Fast 4G", Cache aus: Startscreen sichtbar < 1,5 s; übertragene
Grösse bis zum Startscreen ≤ 60 KB (ohne AR-Paket). (SC-002, research R12)
