# Feature-Spezifikation: Hierarchie der weiterführenden Links

**Feature**: `003-link-hierarchy`  
**Erstellt**: 07.12.2026  
**Status**: Geplant (Plan vom 07.12.2026)

## Nutzerszenarien und Abnahme

### User Story 1 – Den nächsten Schritt erkennen (P1)

Nach einer Runde sehe ich sofort, dass das kostenlose Probetraining die Hauptaktion ist. Wenn ich mich zuerst umsehen möchte, finde ich danach den Shop, die Webseite und das Instagram-Profil.

**Abnahme**

1. Nach einer abgeschlossenen Runde stehen unter dem Ergebnis von oben nach unten **Gratis Probetraining**, **Shop**, **Webseite** und **Folge uns auf Instagram**. Das Probetraining ist als einziger Link im primären Stil hervorgehoben.
2. „Folge uns auf Instagram“ öffnet das Bleu-Gym-Profil in einem neuen Tab. Der Link übergibt weder das Rundenergebnis noch den persönlichen Rekord.
3. „Nochmal“ startet weiterhin eine neue Runde. Die Spielaktion ist von den vier weiterführenden Links unterscheidbar.

### User Story 2 – Auch nach einem AR-Fehler weiterkommen (P2)

Wenn ich wegen eines AR- oder Kamerafehlers über „Zu den Links“ weitergehe, finde ich dieselben vier Ziele in derselben Reihenfolge und Gewichtung.

**Abnahme**

1. Nach verweigerter Kamera ist die Linkseite weiterhin direkt über „Zu den Links“ erreichbar. Das Probetraining steht an erster Stelle und ist als Hauptaktion erkennbar.
2. Die vier Links führen zu denselben Zielen wie auf dem Ergebnisbildschirm.

### User Story 3 – Den persönlichen Highscore teilen (P3)

Nach einer Runde kann ich meinen persönlichen Highscore über eine eigene Aktion mit anderen teilen. Ich wähle selbst, wohin ich ihn sende.

**Abnahme**

1. Auf dem Ergebnisbildschirm steht „Highscore teilen“ unterhalb der vier weiterführenden Links. Die Aktion ist auch verfügbar, wenn die gerade gespielte Runde keinen neuen Rekord gebracht hat.
2. Beim Tippen öffnet sich das Teilen-Menü des Geräts. Der Vorschlag enthält den angezeigten persönlichen Rekord und den öffentlichen Spiellink, zum Beispiel „Mein Highscore bei BLEU GYM Punch: 6’305 Punkte. Schaffst du mehr?“
3. Wenn das Gerät kein Teilen-Menü anbietet, lässt sich der vorbereitete Text kopieren. Falls Kopieren nicht möglich ist, bleibt der Text zum manuellen Markieren sichtbar.
4. Nach einem Abbruch bleibt das Ergebnis sichtbar. Auf der Linkseite nach einem Kamera- oder AR-Fehler gibt es keine Teilen-Aktion.

### Randfälle

- Auf einer mobilen Ansicht von 375 × 667 px sind bei Standard-Textgrösse die vier Links und „Nochmal“ auf dem Ergebnisbildschirm ohne Scrollen sichtbar.
- Auf kleinen Bildschirmen darf „Highscore teilen“ unterhalb des sichtbaren Bereichs liegen. Die Aktion bleibt durch Scrollen erreichbar.
- Visuelle Reihenfolge, Tastaturfokus und Vorlesereihenfolge der vier Links stimmen überein. Die Instagram-Beschriftung bleibt bei vergrösserter Schrift vollständig lesbar.

## Anforderungen

- **FR-001**: Ergebnisbildschirm und Linkseite nach einem Fehler zeigen die vier Links in exakt der folgenden Reihenfolge und mit diesen Beschriftungen.

  | Position | Beschriftung | Ziel |
  |---|---|---|
  | 1 | Gratis Probetraining | `https://www.bleugym.ch/probetraining` |
  | 2 | Shop | `https://www.bleugym.ch/category/all-products` |
  | 3 | Webseite | `https://www.bleugym.ch/` |
  | 4 | Folge uns auf Instagram | `https://www.instagram.com/bleu_gym/` |

- **FR-002**: Gratis Probetraining ist der einzige weiterführende Link mit primärer visueller Hervorhebung. Die drei weiteren Links verwenden einen einheitlichen sekundären Stil. Ihre Priorität ergibt sich aus der Reihenfolge.
- **FR-003**: Jeder Link öffnet sein Ziel in einem neuen Tab. Instagram führt direkt zum Profil, ohne Teilen-Funktion und ohne Übermittlung von Spielwerten.
- **FR-004**: Der Ergebnisbildschirm bietet „Nochmal“ als separate Spielaktion an. Der Fehlerweg bietet weiterhin den direkten Zugang über „Zu den Links“.
- **FR-005**: Auf dem Ergebnisbildschirm sind die vier Links und „Nochmal“ bei 375 × 667 px und Standard-Textgrösse ohne Scrollen erreichbar. Die vier Links folgen beim Lesen und Fokussieren der sichtbaren Reihenfolge.
- **FR-006**: „Highscore teilen“ erscheint als separate, visuell sekundäre Aktion auf dem Ergebnisbildschirm. Die Aktion teilt nach ausdrücklichem Tippen den persönlichen Rekord mit dem öffentlichen Spiellink ohne Quellen- oder Debug-Parameter. Ohne Teilen-Menü gibt es eine Kopiermöglichkeit.

## Erfolgskriterien

- **SC-001**: Auf beiden Bildschirmvarianten stimmen alle vier Beschriftungen, Positionen und Ziele mit FR-001 überein. Genau ein weiterführender Link ist visuell als Hauptaktion hervorgehoben.
- **SC-002**: Mindestens vier von fünf Testpersonen benennen nach einem kurzen Blick auf das Ergebnis das Probetraining als Hauptaktion und beschreiben den Instagram-Link als Weg zum Profil oder zum Folgen.
- **SC-003**: Bei 375 × 667 px mit Standard-Textgrösse sind alle fünf Aktionen auf dem Ergebnisbildschirm ohne Scrollen sichtbar und bedienbar.
- **SC-004**: Bei einer Testsession, in der der Rundenscore unter dem Rekord liegt, enthält der vorbereitete Teilentext genau den angezeigten Rekord. Mit und ohne Teilen-Menü lässt sich derselbe Inhalt weitergeben.

## Annahmen und Abgrenzung

- Die Hierarchie gilt auf beiden Oberflächen mit weiterführenden Links. Shop, Webseite und Instagram unterscheiden sich durch ihre Position.
- „Highscore“ bezeichnet den persönlichen, lokal gespeicherten Rekord. Das Ziel zum Teilen wird auf dem Gerät ausgewählt. Für dieses Feature ist weder eine Instagram-spezifische Veröffentlichung noch eine Bestenliste vorgesehen.
- Diese Spezifikation ersetzt für ihre Umsetzung die bisherige Gleichgewichtung und Reihenfolge aus Feature `001`. Die übrigen Regeln zu Linkzielen und Spielablauf gelten weiter.
- Der Umfang betrifft Schritt 06 der Journey. Feature `002` bleibt laut Projekt-README für das Merch-Motiv vorgesehen.
