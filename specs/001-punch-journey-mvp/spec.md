# Feature Specification: BLEU GYM Punch – Journey-MVP

**Feature Branch**: `001-punch-journey-mvp`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "BLEU GYM Punch MVP: Komplette 6-Schritt-Journey als mobile Web-Experience. 01 Discover: Merch (Shirt, Hangtag, Poster) trägt QR-Code und AR-Marker. 02 Scan: QR öffnet die Seite direkt (mit Platzierungs-Parameter ?src=). 03 AR: Startscreen (Logo, ein Satz, Start-Button) → erst danach Kamera-Erlaubnis → Boxsack erscheint auf dem Marker. 04 Play: genau 3 Schläge per Wischen, mit Sound, Sack-Schwung, Anzeige „1/3"; ein Schlag zählt, auch wenn die Bewegung den Marker kurz verliert. 05 Result: Score und immer das Fazit „Du musst noch trainieren!" (Forced Loss, neckender Ton). 06 Next Step: Linkseite mit 4 gleichwertigen Buttons: Gratis-Probetraining (WhatsApp), Instagram, Website, Shop; plus „Nochmal". Fehlerfälle (Kamera verweigert, In-App-Browser, kein WebGL) führen nie in eine Sackgasse. Bleu-Gym-CI der Website. Keine Einstellungen im UI, keine personenbezogenen Daten, cookielose Events."

## User Scenarios & Testing *(mandatory)*

### User Story 1 – Scannen, Zeitrunde boxen, Ergebnis, Linkseite (Priority: P1)

Eine Person sieht Bleu-Gym-Merch (Shirt, Hangtag oder Poster), scannt den QR-Code mit dem Handy
und landet sofort auf einem Startscreen im Bleu-Gym-Look: Logo, ein Satz, ein Start-Button. Nach
„Start" erlaubt sie die Kamera, richtet das Handy auf den Marker auf dem Merch, und ein Boxsack
erscheint darauf. Sie wischt nach oben, jeder Wisch ist ein Schlag mit Sound, Sack-Schwung
und Punktzahl. Mit dem ersten Schlag startet eine 15-Sekunden-Runde (höchstens 10 Schläge). Danach
sieht sie ihren Gesamtscore, ihren besten Schlag, ihren persönlichen Rekord und das Fazit „Du musst
noch trainieren!". Darunter stehen vier gleichwertige Buttons (Gratis-Probetraining, Instagram, Website,
Shop) und „Nochmal".

**Why this priority**: Das ist die ganze Journey. Ohne sie gibt es kein Produkt und keinen Weg zum
Probetraining.

**Independent Test**: Auf einem iPhone (Safari) und einem Android-Handy (Chrome) den QR scannen,
Kamera erlauben, Marker anvisieren, eine Runde wischen, Ergebnis lesen und „Gratis-Probetraining"
tippen. Es öffnet sich die Probetraining-Seite von Bleu Gym.

**Acceptance Scenarios**:

1. **Given** die Person hat den QR gescannt, **When** die Seite lädt, **Then** sieht sie den
   Startscreen, und es erscheint noch **keine** Kamera-Anfrage.
2. **Given** der Startscreen ist sichtbar, **When** sie „Start" tippt, **Then** fragt das Handy
   nach der Kamera, und nach dem Erlauben sieht sie das Kamerabild mit dem Hinweis, den Marker
   anzuvisieren.
3. **Given** die Kamera läuft, **When** der Marker ins Bild kommt, **Then** erscheint der
   Boxsack darauf, und eine Geste zeigt, dass sie nach oben wischen soll.
4. **Given** der Boxsack ist sichtbar, **When** sie nach oben wischt, **Then** schlägt ein
   Handschuh (links oder rechts je nach Wisch-Seite), es gibt Sound, der Sack schwingt, die
   Punktzahl erscheint, der Zähler springt auf „1/10", und der 15-Sekunden-Timer läuft los.
5. **Given** die Runde läuft, **When** die 15 Sekunden um sind oder der 10. Schlag gezählt ist
   (was zuerst eintritt), **Then** erscheint automatisch das Ergebnis.
6. **Given** das Ergebnis erscheint, **When** sie es liest, **Then** sieht sie den Gesamtscore,
   den besten Schlag, ihren Rekord (mit „Neuer Rekord!", falls übertroffen), das Fazit „Du musst
   noch trainieren!" und die vier Buttons plus „Nochmal", ohne scrollen zu
   müssen (Bildschirm 375×667 oder grösser).
7. **Given** das Ergebnis ist sichtbar, **When** sie „Gratis-Probetraining" tippt, **Then** öffnet
   sich die Probetraining-Seite von Bleu Gym (https://www.bleugym.ch/probetraining).
8. **Given** das Ergebnis ist sichtbar, **When** sie „Nochmal" tippt, **Then** startet eine neue
   Runde mit 0 Punkten, „0/10" und vollem Timer, ohne erneute Kamera-Anfrage.

---

### User Story 2 – Kein Weg endet in einer Sackgasse (Priority: P2)

Nicht jede Person kann oder will AR nutzen: Sie verweigert die Kamera, öffnet den Link in
Instagram oder einem anderen In-App-Browser, ihr Handy kann kein 3D, oder sie findet den Marker
nicht. In jedem dieser Fälle bekommt sie eine kurze, verständliche Erklärung und kommt trotzdem
weiter, bis zur Linkseite.

**Why this priority**: Die Kamera ist die grösste Hürde der Journey. Wer hier hängen bleibt, ist
für Bleu Gym verloren.

**Independent Test**: Kamera verweigern, Link in der Instagram-App öffnen, auf einem Gerät ohne
3D-Unterstützung öffnen, und 20 Sekunden lang keinen Marker zeigen. In jedem Fall muss die
Person mit höchstens zwei Tipps die Linkseite erreichen.

**Acceptance Scenarios**:

1. **Given** die Person verweigert die Kamera, **When** die Verweigerung erkannt wird, **Then**
   sieht sie eine kurze Erklärung, wie sie die Kamera erlauben kann, einen Button „Nochmal
   versuchen" und einen Link direkt zur Linkseite. Ein Spiel ohne Kamera gibt es nicht (Kamera
   bleibt Pflicht; Entscheid 05.12.2026, Prototyp bleibt schlank).
2. **Given** die Seite läuft in einem In-App-Browser (z. B. Instagram), **When** der Startscreen
   erscheint, **Then** sieht sie den Hinweis, den Link im normalen Browser zu öffnen, und kann
   trotzdem weitermachen.
3. **Given** das Gerät kann kein 3D darstellen, **When** die Seite lädt, **Then** sieht sie eine
   kurze Meldung und die Linkseite.
4. **Given** die Kamera läuft, **When** 15 Sekunden lang kein Marker erkannt wird, **Then**
   erscheint ein Hinweis, was zu tun ist (Marker zeigen, mehr Licht, Abstand), und ein Weg zur
   Linkseite.
5. **Given** ein Fehler-Overlay ist sichtbar, **When** sie es ansieht, **Then** gibt es dort keine
   technischen Fehlermeldungen (z. B. „NotAllowedError").

---

### User Story 3 – Wissen, ob es wirkt (Priority: P3)

Jeremy und Pascal wollen sehen, wo gescannt wird, wie viele Leute bis zum Ende spielen und
welche Buttons sie auf der Linkseite tippen, ohne Personen zu tracken.

**Why this priority**: Ohne Messung lässt sich nicht entscheiden, ob AR, Forced Loss und die
Linkseite funktionieren (die bewussten Abweichungen vom Audit).

**Independent Test**: Mit `?src=poster` scannen, durchspielen, „Instagram" tippen; danach sind
die zugehörigen Ereignisse anonym mit Quelle `poster` auswertbar.

**Acceptance Scenarios**:

1. **Given** der QR enthält `?src=shirt`, **When** die Seite lädt, **Then** wird die Quelle
   `shirt` mit allen Ereignissen dieser Sitzung erfasst.
2. **Given** eine Person spielt durch, **When** sie die Journey-Schritte passiert, **Then** werden
   die Ereignisse Seitenaufruf, Start, Kamera erlaubt/verweigert, Marker gefunden, Schlag (1–10),
   Ergebnis, Button-Klick (welcher), Nochmal und Fehler (Art) erfasst.
3. **Given** Ereignisse werden erfasst, **When** man sie prüft, **Then** enthalten sie keine
   personenbezogenen Daten, und es werden keine Cookies gesetzt.

---

### User Story 4 – Marker-Seite für den Test (Priority: P2)

Für den Prototyp bleibt der bestehende HIRO-Marker. Die vorhandene Marker-Seite zeigt QR-Code und
Marker so, dass man sie ausdrucken oder auf einem zweiten Bildschirm zeigen kann. Ein eigener
Bleu-Gym-Marker bzw. das Merch-Motiv als Marker ist ausdrücklich ein späteres Feature.

**Why this priority**: Ohne Marker gibt es kein AR-Erlebnis; für Tests reicht der bestehende.

**Independent Test**: Marker-Seite auf Laptop öffnen, mit Handy QR scannen, Marker anvisieren;
der Boxsack erscheint.

**Acceptance Scenarios**:

1. **Given** die Marker-Seite ist offen, **When** man den QR scannt, **Then** öffnet sich die
   Experience (mit `src`, falls im QR enthalten).
2. **Given** der Marker ist im Kamerabild, **When** er bei normalem Raumlicht aus 30–80 cm
   angevisiert wird, **Then** erscheint der Boxsack innerhalb von 2 Sekunden.
3. **Given** die Marker-Seite, **When** man sie ansieht, **Then** sieht sie im Bleu-Gym-Look aus
   und erklärt in einem Satz, was zu tun ist.

### Edge Cases

- Die Person wischt während der Schlag-Animation erneut: Der zweite Wisch wird ignoriert, bis der
  vorige Schlag fertig ist. Es werden nie mehr als 10 Schläge pro Runde gezählt.
- Der Marker geht während der Runde verloren: Der Timer läuft weiter; nach Ablauf erscheint das
  Ergebnis mit den bis dahin gezählten Schlägen.
- Der Speicher des Browsers ist gesperrt (privates Surfen): Das Spiel funktioniert, der Rekord gilt
  dann nur für diesen Besuch.
- Der Marker geht während eines Schlags verloren (Handy wackelt): Der Schlag zählt, wenn der
  Marker in der letzten Sekunde davor sichtbar war.
- Der Marker ist vor dem ersten Schlag nicht sichtbar: Wischen löst keinen gezählten Schlag aus,
  stattdessen erscheint der Hinweis, den Marker anzuvisieren.
- Die Person tippt statt zu wischen: Es erscheint der Hinweis „Nach oben wischen", kein Schlag
  wird gezählt.
- Die Person dreht das Handy ins Querformat: Die Ansicht bleibt bedienbar, oder es erscheint ein
  Hinweis, das Handy hochkant zu halten.
- Die Person verlässt die Seite (App-Wechsel) und kommt zurück: Die Kamera läuft wieder an, die
  laufende Runde bleibt erhalten.
- Ein Link öffnet sich: Die Bleu-Gym-Seite öffnet in einem neuen Tab, damit die Person mit
  „Zurück" wieder beim Ergebnis landet.
- Langsame Mobilverbindung: Der Startscreen ist sichtbar, bevor die schweren Teile geladen sind;
  „Start" zeigt einen Ladezustand, bis AR bereit ist.
- Ton ist stumm geschaltet: Das Spiel funktioniert ohne Ton; Treffer sind sichtbar
  (Sack-Schwung, Zahl, kurzes Wackeln des Bildes).

## Requirements *(mandatory)*

### Functional Requirements

**Journey & Ablauf**

- **FR-001**: Die Experience MUST einem festen Ablauf folgen: Startscreen → Kamera → Marker
  suchen → Zeitrunde (Schläge) → Ergebnis mit Linkseite. Jeder Schritt hat genau einen Zustand.
- **FR-002**: Die Kamera-Erlaubnis MUST erst nach dem Tipp auf „Start" angefragt werden.
- **FR-003**: Der Startscreen MUST nur Logo, einen Satz und einen Start-Button zeigen, plus
  ggf. einen kurzen Hinweis bei In-App-Browsern.
- **FR-004**: Die Oberfläche MUST keine Einstellungen, Modus-Schalter oder Debug-Elemente zeigen.

**Spiel**

- **FR-005**: Eine Runde MUST mit dem ersten akzeptierten Wisch starten und enden, sobald 15 Sekunden
  vergangen sind oder 10 Schläge gezählt sind (was zuerst eintritt). Dauer und Maximum sind
  konfigurierbar. *(Änderung 05.12.2026, vorher: genau 3 Schläge)*
- **FR-006**: Ein Schlag MUST durch Wischen nach oben ausgelöst werden; die Wisch-Seite (links/
  rechts) bestimmt den Handschuh.
- **FR-007**: Die Punktzahl eines Schlags MUST allein aus der Wischbewegung (Länge und
  Geschwindigkeit) entstehen, ohne Zufall: gleiche Bewegung ergibt gleiche Punktzahl.
- **FR-008**: Jeder gezählte Schlag MUST Feedback geben: Punktzahl, Sound, Sack-Schwung,
  Zähler („1/10" …) und auf Android eine kurze Vibration. Die Restzeit ist während der Runde
  sichtbar.
- **FR-009**: Ein Schlag MUST zählen, wenn der Marker innerhalb der letzten Sekunde vor dem
  Treffer sichtbar war.
- **FR-010**: Beim ersten Schlag einer Sitzung MUST eine animierte Geste zeigen, dass nach oben
  gewischt wird; sie verschwindet nach dem ersten gezählten Schlag.
- **FR-011**: Eingaben während laufender Schlag-Animation oder während Overlays MUST ignoriert
  werden.

**Ergebnis & Linkseite**

- **FR-012**: Nach dem dritten Schlag MUST automatisch das Ergebnis erscheinen, mit Gesamtscore
  (Summe aller Schläge der Runde) und immer dem Fazit „Du musst noch trainieren!".
- **FR-013**: Unter dem Fazit MAY ein zusätzlicher neckender Satz stehen, der vom Score abhängt;
  das Fazit selbst bleibt immer gleich. Kein Text bezieht sich auf Körper, Geschlecht oder Alter.
- **FR-014**: Das Ergebnis MUST vier gleich gewichtete Buttons zeigen: „Gratis-Probetraining",
  „Instagram", „Website", „Shop", sowie „Nochmal". Alle sind ohne Scrollen sichtbar (ab 375×667).
- **FR-015**: „Gratis-Probetraining" MUST https://www.bleugym.ch/probetraining öffnen.
- **FR-016**: „Instagram" MUST https://www.instagram.com/bleu_gym/ öffnen, „Website"
  https://www.bleugym.ch/ und „Shop" https://www.bleugym.ch/category/all-products.
  Alle vier Links öffnen in einem neuen Tab.
- **FR-017**: „Nochmal" MUST eine neue Runde starten (Score 0, Zähler 0/10, voller Timer) ohne
  neue Kamera-Anfrage.
- **FR-017a**: Das Ergebnis MUST den besten Einzelschlag der Runde und den persönlichen Rekord
  (höchster Gesamtscore) zeigen; wird der Rekord übertroffen, steht „Neuer Rekord!". Der Rekord wird
  nur auf dem Gerät gespeichert, nie gesendet. *(Änderung 05.12.2026)*

**Fehlerfälle**

- **FR-018**: Bei verweigerter Kamera, In-App-Browser, fehlender 3D-Unterstützung oder 15 s ohne
  Marker MUST eine verständliche Meldung mit nächstem Schritt erscheinen; die Linkseite MUST
  von jedem dieser Zustände aus mit höchstens zwei Tipps erreichbar sein.
- **FR-019**: Technische Fehlermeldungen von Drittkomponenten MUST NOT sichtbar sein.

**Merch**

- **FR-020**: Für den Prototyp MUST der bestehende HIRO-Marker verwendet werden; die Marker-Seite
  zeigt Marker und QR im Bleu-Gym-Look. Eigene Merch-Marker sind nicht Teil dieses Features.
- **FR-021**: Der Marker MUST zuverlässig erkannt werden (siehe SC-003).

**Messung & Datenschutz**

- **FR-022**: Die Quelle aus dem `src`-Parameter MUST mit allen Ereignissen einer Sitzung
  erfasst werden; fehlt sie, gilt `direkt`.
- **FR-023**: Die Ereignisse aus User Story 3 MUST anonym und ohne Cookies erfasst werden; es
  werden keine personenbezogenen Daten gespeichert oder gesendet. Kamerabilder verlassen das
  Gerät nie.
- **FR-024**: Eine kurze Datenschutz-Zeile MUST auf dem Start- oder Ergebnis-Screen erreichbar
  sein.

**Marke & Zugänglichkeit**

- **FR-025**: Gestaltung MUST der Bleu-Gym-CI folgen (Schwarz, Petrol, Mint, Weiss; Anton +
  Helvetica/Arial; keine Glow-, Glas- oder Verlaufseffekte); Boxsack und Handschuhe in
  Markenfarben mit Bleu-Gym-Logo.
- **FR-026**: Texte MUST mindestens 14 px gross sein; Zoomen MUST erlaubt bleiben ausserhalb der
  Spielansicht; bei „reduzierte Bewegung" entfallen Bildwackeln und grosse Animationen.

### Key Entities

- **Sitzung**: ein Besuch ab Seitenaufruf; Quelle (`src`), persönlicher Rekord (nur auf dem Gerät). Nicht
  personenbezogen, nicht gespeichert über den Besuch hinaus.
- **Runde**: Zeitrunde (15 s, max. 10 Schläge); Startzeit, Gesamtscore, bester Schlag.
- **Schlag**: Nummer (1–10), Seite (links/rechts), Punktzahl.
- **Ereignis**: Name, Quelle, ggf. Wert (Schlagnummer, Button, Fehlerart, Score-Bereich).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Eine Person ohne Vorwissen kommt vom Scan bis zur Linkseite in unter 60 Sekunden
  (Median im Test mit 5–8 Personen).
- **SC-002**: Der Startscreen ist auf einer simulierten schnellen 4G-Verbindung in unter
  1,5 Sekunden sichtbar.
- **SC-003**: Der gedruckte Marker wird bei normalem Raumlicht aus 30–80 cm in mindestens 9 von
  10 Versuchen innerhalb von 2 Sekunden erkannt, auf iPhone und Android.
- **SC-004**: Mindestens 9 von 10 Schlägen, die bei sichtbarem Marker ausgelöst werden, werden
  gezählt (kein „verlorener" Schlag durch Wackeln).
- **SC-005**: In 100 % der getesteten Fehlerfälle (Kamera verweigert, In-App-Browser, kein 3D,
  kein Marker) erreicht die Person die Linkseite mit höchstens zwei Tipps.
- **SC-006**: Mindestens 4 von 5 Testpersonen verstehen ohne Hilfe, dass sie wischen müssen.
- **SC-007**: Mindestens 4 von 5 Testpersonen empfinden das Fazit als witzig oder motivierend,
  nicht als herablassend.
- **SC-008**: Nach einer Testsession sind alle Journey-Ereignisse pro Quelle auswertbar.

## Assumptions

- Dies ist ein schlanker Prototyp der Journey, kein Produktions-Release (Entscheid 05.12.2026).
  Kamera bleibt Pflicht; es gibt keinen Spielmodus ohne AR.
- Marker: bestehender HIRO-Marker. Eigener Bleu-Gym-Marker / Merch-Motiv als Marker und
  druckfertige Merch-Vorlagen folgen in einem späteren Feature.
- Zielgeräte: iPhone mit aktuellem oder vorletztem iOS (Safari), Android mit aktuellem Chrome.
- Probetraining führt im Prototyp auf die Probetraining-Seite der Website. Ein vorbefüllter
  WhatsApp-Link mit Score (Kennwort „BLEU PUNCH") ist ein späteres Feature (Entscheid 05.12.2026).
- Links (Stand 05.12.2026): Website https://www.bleugym.ch/, Instagram
  https://www.instagram.com/bleu_gym/, Probetraining https://www.bleugym.ch/probetraining,
  Shop https://www.bleugym.ch/category/all-products.
- Logo und Schrift Anton dürfen im Spiel verwendet werden.
- Sprache ist Deutsch; Mehrsprachigkeit ist nicht Teil dieses Features.
- Das Wischen ist die einzige Steuerung im MVP; Schütteln ist nicht Teil dieses Features.
- Hosting bleibt statisch (GitHub Pages); eine Subdomain von bleugym.ch ist nicht Teil dieses
  Features.
- Keine Leaderboards, Accounts, Teilen-Funktion oder Shop-Integration in diesem Feature.
