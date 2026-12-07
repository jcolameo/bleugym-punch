# Spike: Merch-Motiv als AR-Marker (Bild-Tracking)

**Branch:** `spike/image-tracking` · **Live:** https://jcolameo.github.io/bleugym-punch/qr.html
**Frage:** Kann das Boxhandschuh-Motiv vom Shirt den HIRO-Marker ersetzen – im Browser, ohne App?

## Ergebnis

| Datum | Test | Ergebnis |
|---|---|---|
| 05.12.2026 | Mac, künstliche Kamera (Motiv gedreht, klein, Rauschen) | ✅ erkannt in 0,1–1,1 s, 94–100 % stabil |
| 05.12.2026 | Halbton-QR (Handschuhe = QR + Marker), ZXing-Leser | ✅ Papier (normaler QR), ✅ Shirt nur mit Invert-Unterstützung |
| 07.12.2026 | **Jeremy, iPhone, reines Handschuh-Motiv am Bildschirm** (`qr.html`, Standard) | **✅ Handschuhe werden erkannt** |
| offen | Ausgedruckt auf Papier | NICHT GETESTET |
| offen | Auf einem Shirt (Falten, Licht, Abstand 30–80 cm) | NICHT GETESTET |
| offen | Liest die iPhone-Kamera-App den Halbton-QR (A hell/dunkel, B dunkel/hell)? | NICHT GETESTET |

**Fazit:** Bild-Tracking ist machbar. Der HIRO-Marker kann durch das Merch-Motiv ersetzt werden.
Zum *Öffnen* der Seite braucht es weiterhin QR (normal oder Halbton), NFC oder einen Link.

## Technik

- MindAR 1.2.5 + A-Frame 1.5 (`?ar=mindar`), ~674 KB gzip (leichter als AR.js + A-Frame 1.3, ~1,06 MB).
- Marker aus Bild: `tools/compile-target/` (lokal, 127.0.0.1). Aktuell aus dem Mockup-Ausschnitt (280×470,
  3× hochskaliert) – mit der Original-Druckdatei neu erzeugen.
- Halbton-QR: `tools/halftone-qr/make.py` (Fehlerkorrektur H, 7×7 Unterpixel).
- Stolpersteine: MindAR rechnet in Bildpixeln (Kamera near = 10) → Handschuhe mussten hinter die
  near-Ebene; eingebaute A-Frame/MindAR-Knöpfe ausgeblendet.

## Nächste Schritte

1. Original-Druckdatei der Handschuhe (ohne Mockup) → Marker neu kompilieren.
2. Test auf Papier und Shirt; Halbton-QR mit iPhone-Kamera-App prüfen.
3. Entscheid Öffnen-Weg (Halbton-QR / kleiner QR / NFC / Link) → Feature `002` per `/speckit-specify`.
