# Gerätetest-Protokoll: 001-punch-journey-mvp

Ablauf und Szenarien: [quickstart.md](./quickstart.md). Pro Szenario eintragen: ✅ / ❌ + Notiz.

## Vorbereitung

1. Laptop und Handys im selben WLAN.
2. Im Projektordner: `uv run --no-project --python 3.14 serve.py` → zeigt `Läuft: https://<LAN-IP>:8443`.
   Handy und Mac müssen im **selben Netz** sein; `marker.html` immer über die **aktuelle** IP öffnen
   (der QR übernimmt die Adresse aus der Mac-Adressleiste).
3. Am Laptop `https://<LAN-IP>:8443/marker.html` öffnen (Zertifikatswarnung bestätigen).
4. Mit dem Handy den QR scannen, Zertifikatswarnung einmal bestätigen.
5. Bildschirmhelligkeit am Laptop hoch, Spiegelungen vermeiden – oder `vendor/ar/hiro.png` ausdrucken.

## Vorab im Desktop-Browser geprüft (Claude, 05.12.2026, Chrome, ohne Kamerabild)

Kamera und Marker wurden über die AR.js-Ereignisse simuliert; Wischen per Pointer-Events.

| Prüfung | Ergebnis |
|---|---|
| Startscreen ohne Kamera-Anfrage | ✅ Anfrage erst nach „Start" |
| Kritischer Pfad bis Startscreen | ✅ ~51 KB unkomprimiert, First Paint 0,7 s lokal; AR-Paket lädt danach |
| Marker suchen → Marker gefunden → Wisch-Geste | ✅ |
| Tipp statt Wisch → „Nach oben wischen", kein Versuch verbraucht | ✅ |
| 3 Wische → 1/3, 2/3, 3/3 → Ergebnis, schneller Wisch > langsamer | ✅ (855 / 238 / 473 = 1566) |
| Ergebnis: Fazit, Zusatzsatz, 4 Links korrekt + neuer Tab, passt auf 667 px Höhe | ✅ (565 px) |
| „Nochmal" ohne neue Kamera-Anfrage | ✅ |
| Kamera-Fehler → verständliche Meldung → „Zu den Links" | ✅ |
| Konsole ohne Fehler | ✅ |
| **Echtes Kamerabild, Marker-Tracking, Sound, Vibration** | **NICHT GETESTET** – braucht Gerät |

## T027 – Szenarien 1–8 (Jeremy)

| # | Szenario | iPhone (Modell, iOS) | Android (Modell, Chrome) |
|---|---|---|---|
| 1 | Seite öffnen: Startscreen, keine Kamera-Anfrage | | |
| 2 | Start → erlauben → Marker: Sack < 2 s, Wisch-Geste | | |
| 3 | Wischen (links/rechts): Handschuh-Seite, Sound, Schwung, Zähler n/10, Timer läuft ab 1. Schlag | | |
| 3b | Runde endet nach 15 s **oder** 10 Schlägen; Ergebnis mit bestem Schlag + Rekord | | |
| 3c | Kamerabild füllt den ganzen Bildschirm (kein schwarzer Balken) | | |
| 4 | Ergebnis ohne Scrollen sichtbar | | |
| 5 | Alle 4 Links öffnen die richtige Seite in neuem Tab | | |
| 6 | „Nochmal": 0/10, Timer 15.0, keine neue Kamera-Anfrage; Rekord bleibt (auch nach Neuladen) | | |
| 7 | Tippen statt wischen: Hinweis, kein Versuch verbraucht | | |
| 8 | Schnell mehrfach wischen: max. 1 Schlag pro Animation, nie mehr als 10 | | |

Beobachtungen (Gefühl, Grösse von Sack/Handschuhen, Ruckeln, Hitze, Verständlichkeit):

- 05.12.2026, Jeremy, iPhone (Safari, Hotspot): Journey läuft ✅. Kamerabild halb schwarz ❌ → behoben
  (T045). Wunsch: mehr Versuche + Score-System → Zeitrunde 15 s / max. 10 + bester Schlag + Rekord
  (T046–T052). Verbindung: Safari fiel nach der Zertifikatswarnung auf http:// zurück → serve.py leitet
  http → https um und läuft mit Python 3.14 (TLS 1.3).

## Nachtest im Browser nach Änderung (Claude, 05.12.2026, iPhone-Nachbau 390×844 / 375×667, künstliche Kamera)

| Prüfung | Ergebnis |
|---|---|
| Hochformat-Stream 720×1280: Kamerabild deckt Breite ab | ✅ 100 % (vorher 17 %), Video und 3D-Ebene zentriert |
| 10 schnelle Schläge → Ende nach 10. Schlag | ✅ 4,9 s, Score 6305, bester Schlag 675, „Neuer Rekord!", gespeichert |
| „Nochmal" → 0/10, Timer 15.0 | ✅ |
| 2 Schläge, Zeit läuft ab → Ende nach 15 s | ✅ Score 397, kein neuer Rekord, Rekord bleibt 6305 |
| Timer in den letzten 5 s hervorgehoben | ✅ |
| Ergebnis auf 375×667 ohne Scrollen | ✅ |
| Echtes Gerät nach der Änderung | **NICHT GETESTET** |

## Phase 4 / User Story 2 – Fehlerfälle

### Vorab im Browser geprüft (Claude, 07.12.2026, Chrome, Fehler simuliert)

| Fall | Meldung | Weiter | Ergebnis |
|---|---|---|---|
| Kamera verweigert (HIRO) | „Kamera blockiert" + Anleitung je Gerät | 1 Tipp → 4 Links; „Nochmal versuchen" lädt neu → Startscreen | ✅ |
| Kamera verweigert (Bild-Tracking) | „Kamera blockiert" | 1 Tipp → 4 Links | ✅ |
| Keine Kamera-API | „Keine Kamera verfügbar" | 1 Tipp → 4 Links | ✅ |
| Kein WebGL | „Kein 3D möglich" | 1 Tipp → 4 Links | ✅ |
| 15 s kein Marker | „Kein Marker gefunden" nach 15,3 s | „Nochmal versuchen" → Suche ohne Neuladen | ✅ |
| Instagram-Browser (UA simuliert) | Hinweis auf Startscreen + „Link kopieren"; Kamera-Fehler → In-App-Text | 1 Tipp → 4 Links | ✅ |
| Technische Fehlertexte / AR.js-Popup sichtbar | – | – | ✅ nie |
| **Echtes Gerät** | | | **NICHT GETESTET** |

### T034 – Szenarien 9–11 (Jeremy)

| # | Szenario | iPhone | Android |
|---|---|---|---|
| 9 | „Start" → Kamera **ablehnen**: verständliche Meldung, kein technischer Text; „Zu den Links" | | |
| 9b | Danach Kamera in den Einstellungen erlauben → „Nochmal versuchen" → Spiel startet | | |
| 10 | Link in **Instagram** öffnen (z. B. per DM an dich selbst): Hinweis auf Startscreen, „Link kopieren" funktioniert | | |
| 11 | Kamera **nicht** auf den Marker richten, 15 s warten: Tipps + „Zu den Links"; „Nochmal versuchen" → Suche | | |
