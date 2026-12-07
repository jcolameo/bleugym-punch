# BLEU GYM Punch Constitution

Interaktives Merch-Erlebnis für Bleu Gym (Boxgym in Baden): Wer das Merch scannt, boxt in AR auf
einen Boxsack, bekommt ein Ergebnis und landet auf einer Linkseite (Probetraining, Instagram,
Website, Shop). Alle Projektdokumente sind auf Deutsch.

## Core Principles

### I. Die Journey ist der Massstab

Jedes Feature MUSS einem der sechs Journey-Schritte dienen:
01 Discover (Merch) → 02 Scan → 03 AR/Game → 04 Play (kurze Zeitrunde) → 05 Result → 06 Next Step
(Linkseite). Was keinem Schritt dient, wird nicht gebaut. Vom Scan bis zur Linkseite SOLL eine
Person in unter ca. 60 Sekunden kommen.

*Begründung:* Die Zielgruppe hat nicht nach einem Spiel gesucht. Jeder Zusatzschritt kostet Leute.

### II. AR im Kern, aber ohne Sackgasse

AR (Marker-Tracking im Browser) ist Kern des Erlebnisses. Die Kamera-Hürde MUSS abgefedert werden:

- Die Kamera-Erlaubnis wird erst angefragt, nachdem die Person weiss, was passiert (nach „Start").
- Jeder Fehlerfall (Kamera verweigert, In-App-Browser, kein WebGL, Marker nicht gefunden) zeigt
  eine verständliche Meldung mit nächstem Schritt.
- Kein Zustand darf eine Sackgasse sein: Von jedem Fehler aus MUSS die Linkseite erreichbar sein.
- Ein Schlag darf nicht daran scheitern, dass die eigene Schlagbewegung das Tracking stört.

*Begründung:* AR ist der Wow-Moment der Merch-Idee, aber auch das grösste Abbruchrisiko.

### III. Forced Loss als Markenpointe

Das Ergebnis endet immer mit der Botschaft „Du musst noch trainieren!". Der angezeigte Score DARF
variieren, das Fazit nicht. Der Ton ist neckend und einladend, nie abwertend. Sprüche beziehen sich
NIE auf Körper, Geschlecht oder Alter (Bleu Gym ist „für alle Level", inkl. Ladies- und Kids-Kurse).

*Begründung:* Die Pointe ist die Brücke zum Probetraining.

### IV. Bleu-Gym-Marke statt Arcade-Look

Es gilt die CI der aktuellen Website bleugym.ch:

- Farben: Schwarz `#000000`, Petrol `#224D52`, Mint `#70DCBE`, Weiss. Keine weiteren Akzentfarben.
- Schrift: Anton (Display, Grossbuchstaben) und Helvetica/Arial (Text). Mindestgrösse 14 px.
- Verboten: Glow, Glasmorphismus/Blur, Farbverläufe, Vollbild-Blitze, mehrere Eckenradien.
- Bewegung nur als Feedback (Treffer, Sack-Schwung, Zahl zählt hoch), nicht als Dekoration.

### V. Mobile-first und leicht

Zielplattformen sind iPhone Safari und Android Chrome (aktuelle und vorletzte Hauptversion).

- Ein Lade-/Startscreen MUSS sofort sichtbar sein, bevor schwere Bibliotheken geladen sind.
- Schwere Bibliotheken (AR, 3D) werden nicht render-blockierend geladen.
- Statisches Hosting ohne Build-Pflicht (GitHub Pages). Abhängigkeiten liegen versioniert in
  `vendor/`, kein CDN-Zwang zur Laufzeit.
- Das Ladebudget wird im Plan pro Feature festgelegt und gemessen.

### VI. Einfachheit

- Ein Ziel: der Boxsack. Keine Entwickler-Schalter, Einstellungen oder Debug-UI für Endnutzer.
- Keine Accounts, kein Backend, kein Leaderboard im MVP.
- Keine personenbezogenen Daten. Analytics nur cookielos und anonym.
- Zustand ist eine explizite Zustandsmaschine (Intro → Kamera → Zeitrunde → Ergebnis →
  Linkseite), keine verstreuten Flags.

### VII. Verifikation auf echten Geräten

- Spiellogik (Zustandsmaschine, Score, Sprüche) liegt in eigenen Modulen ohne DOM/AR-Abhängigkeit
  und ist automatisiert getestet.
- Alles, was Kamera, Sensoren oder Tracking betrifft, MUSS vor dem Merge auf mindestens einem
  iPhone und einem Android-Gerät über `serve.py` (HTTPS) getestet werden. Ungetestetes wird als
  „NICHT GETESTET" markiert, nie als erledigt.

## Technische Rahmenbedingungen

- Sprache: HTML, CSS, JavaScript (ES-Module), keine Pflicht-Toolchain für das Ausliefern.
- Tests: ein leichtgewichtiger Test-Runner für die Logikmodule (Wahl im Plan).
- Secrets & Internes: `*.pem`/Schlüssel, `.env*`, interne Dokumente (`docs/PRODUCT_AUDIT.md`,
  `docs/internal/`) und `dist/` werden nie committet (`.gitignore`). Das Repo kann öffentlich sein.
- Der alte AR.js-Prototyp ist als Tag `prototype-ar` erhalten und dient als Referenz.

## Arbeitsablauf & Qualitäts-Gates

- Spec-Driven: `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` →
  `/speckit-implement` → `/speckit-converge`. Jede Feature-Arbeit läuft auf einem eigenen Branch.
- Gate vor dem Merge: Logiktests grün, Gerätetest dokumentiert (Gerät, Browser, Ergebnis),
  keine Verstösse gegen Prinzip IV.
- Committet und gepusht wird nur auf Wunsch von Jeremy.

## Bewusste Abweichungen vom Audit

Der Audit `docs/PRODUCT_AUDIT.md` (20.11.2026; internes Dokument, nur lokal, nicht im Repo)
empfahl anders. Am 05.12.2026 hat Jeremy entschieden:

| Thema | Audit-Empfehlung | Entscheid | Getragenes Risiko |
|---|---|---|---|
| AR | Kein AR im MVP | AR im Kern | Abbruch bei Kamera-Erlaubnis, Tracking-Probleme |
| Next Step | Ein dominanter WhatsApp-CTA | Linkseite mit 4 Buttons | Gleichwertige Optionen konkurrieren |
| Score | Ehrlicher Score, gestufte Sprüche | Forced Loss | Fällt auf, wenn Leute vergleichen |
| Play | Genau 3 Versuche | Zeitrunde 15 s, max. 10 Schläge; bester Schlag + Rekord (1.1.0) | Längere Spielzeit bis zur Linkseite |

Diese Risiken werden im ersten Test mit echten Personen gezielt beobachtet.

## Governance

- Diese Constitution hat Vorrang vor anderen Arbeitsweisen im Projekt.
- Änderungen nur per `/speckit-constitution`, mit Begründung und Versionssprung (SemVer:
  MAJOR = Prinzip entfernt/umdefiniert, MINOR = neues Prinzip/Abschnitt, PATCH = Formulierung).
- Jeder Plan (`plan.md`) prüft im „Constitution Check" alle sieben Prinzipien. Verstösse müssen
  begründet oder behoben werden.

**Version**: 1.1.0 | **Ratified**: 2026-12-05 | **Last Amended**: 2026-12-05
