# Quickstart: Hierarchie der weiterführenden Links prüfen

**Feature**: `003-link-hierarchy` | **Datum**: 2026-12-07

Diese Anleitung prüft das Feature end-to-end. Details zu Regeln stehen in
[contracts/link-hierarchy.md](./contracts/link-hierarchy.md) und [contracts/share.md](./contracts/share.md),
die Daten in [data-model.md](./data-model.md).

## Voraussetzungen

- Node ≥ 20 für die Logiktests
- Für den Gerätetest: iPhone mit Safari und Android mit Chrome, beide im selben WLAN wie der PC
- HTTPS über `serve.py` (Kamera und Clipboard brauchen einen sicheren Kontext)

## 1. Logiktests

```bash
npm test
```

**Erwartet**: alle Tests grün, inklusive `tests/share.test.js` (Textformat, `0`, negative/NaN-
Eingabe, URL ohne Parameter).

## 2. Lokal starten

```bash
python serve.py
```

Am PC `https://localhost:8000/` öffnen, Zertifikatswarnung akzeptieren. Am Handy die im Terminal
angezeigte LAN-Adresse verwenden.

## 3. Ergebnisbildschirm (US1, US3)

1. „Start" → Kamera erlauben → eine Runde spielen (15 s oder 10 Schläge).
2. Im Ergebnis von oben nach unten prüfen:
   - **Gratis Probetraining** (Mint, einziger primärer Button)
   - **Shop**, **Webseite**, **Folge uns auf Instagram** (Petrol, gleicher Stil)
   - **Nochmal** (Textlink)
   - **Highscore teilen** (Textlink, darunter)
3. Jeden Link antippen: öffnet in neuem Tab das richtige Ziel; Instagram zeigt das Profil
   `bleu_gym` und die URL enthält keinen Score und keinen Rekord.
4. „Nochmal" startet eine neue Runde.
5. „Highscore teilen" antippen: Geräte-Teilen-Menü erscheint, Text enthält den angezeigten Rekord
   (z. B. `6'305`) und den Spiellink ohne `?src=`, `?ar=` oder `?debug=`.
6. Teilen abbrechen: Ergebnis bleibt unverändert sichtbar.
7. Teilen erneut antippen und im Menü „Kopieren" wählen: eingefügter Text entspricht dem Vorschlag.

**Erwartet**: Reihenfolge, Stil und Ziele wie in FR-001/FR-002; Teilen wie in FR-006.

## 4. Fehlerweg (US2)

1. Neue Seite laden, „Start" antippen und die Kamera verweigern.
2. „Zu den Links" antippen.
3. Prüfen: dieselben vier Ziele in derselben Reihenfolge, Probetraining primär.
4. Prüfen: keine Teilen-Aktion auf dieser Seite.

**Erwartet**: kein Unterschied zur Ergebnisliste ausser dem fehlenden Teilen (US2, L9, S1).

## 5. Kleine Ansicht (FR-005, SC-003)

1. Im Browser die Geräteansicht auf 375 × 667 px stellen (oder ein iPhone SE nutzen),
   Standard-Textgrösse.
2. Ergebnisbildschirm öffnen.
3. Prüfen: vier Links und „Nochmal" sind ohne Scrollen sichtbar und antippbar.
4. Mit Tab durch die Links gehen: Fokus läuft von Probetraining nach Instagram, dann „Nochmal".
5. Browser-Textgrösse erhöhen: „Folge uns auf Instagram" bleibt vollständig lesbar (umbricht,
   wird nicht abgeschnitten).

**Erwartet**: keine Scrollnotwendigkeit für die fünf Aktionen, Fokusreihenfolge = sichtbare
Reihenfolge.

## 6. Rückfallebenen des Teilens

- **Ohne Web Share** (z. B. Desktop-Firefox): Tipp auf „Highscore teilen" kopiert den Text;
  Button zeigt „Kopiert ✓".
- **Ohne Clipboard** (Berechtigung verweigert): der Text erscheint markierbar unter dem Button.

**Erwartet**: derselbe Inhalt ist in allen drei Wegen verfügbar (SC-004).

## 7. Gerätetest protokollieren

Gerät, Browser-Version, Datum und Ergebnis in `specs/001-punch-journey-mvp/device-test.md`
ergänzen. Ungetestete Punkte als **NICHT GETESTET** markieren, nie als erledigt.

## Prüfprotokoll (Abacus, 07.12.2026)

| Abschnitt | Ergebnis |
|---|---|
| 1 Logiktests | ✅ `node --test`: 90 Tests, 90 grün (inkl. `links.test.js` 5, `share.test.js` 6) |
| 2 Lokal starten | ✅ statischer Server auf Port 8123, Seite lädt ohne Konsolenfehler |
| 3 Ergebnisbildschirm | ✅ Reihenfolge, Beschriftung, Stil, `target`/`rel` im DOM geprüft; Teilen-Text und URL per Test geprüft |
| 3 Teilen-Menü real | **NICHT GETESTET** – braucht iPhone/Android |
| 4 Fehlerweg | ✅ `#links` zeigt dieselbe Liste, kein `#share` im Screen |
| 5 Kleine Ansicht | ✅ 375 × 667 px: `scrollHeight` = `clientHeight` = 667, „Nochmal" endet bei 596 px (625 px mit Badge und zweizeiligem Spruch) |
| 5 Fokusreihenfolge | ✅ DOM-Reihenfolge = sichtbare Reihenfolge, kein `tabindex`, kein CSS-`order` |
| 6 Rückfallebenen des Teilens | **NICHT GETESTET** – Clipboard/Web Share brauchen ein echtes Gerät |
| 7 Gerätetest | offen, siehe `device-test.md` → T025 |
