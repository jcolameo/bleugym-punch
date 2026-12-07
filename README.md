# BLEU GYM Punch

Interaktives Merch-Erlebnis für Bleu Gym: Merch scannen → AR-Boxsack → 15-Sekunden-Runde →
Ergebnis („Du musst noch trainieren!") → Links (Probetraining, Instagram, Website, Shop).

**Live:** https://jcolameo.github.io/bleugym-punch/qr.html

## Branches (Repo `jcolameo/bleugym-punch`)

| Branch | Inhalt |
|---|---|
| `001-punch-journey-mvp` | **Arbeitsstand** – hier weiterarbeiten (Code, Specs, Tests, Tools) |
| `spike/image-tracking` | Bild-Tracking-Spike (in `001` enthalten) |
| `src/main` | Startpunkt mit Spec-Kit-Setup |
| `main` | **Nur die Website** (GitHub Pages). Nicht direkt darin entwickeln. |
| Tag `prototype-ar` | Alter AR.js-Prototyp |

## Auf einem neuen Rechner weiterarbeiten

```bash
git clone https://github.com/jcolameo/bleugym-punch.git bleugym
cd bleugym
git switch 001-punch-journey-mvp      # Arbeitsstand (main ist nur die Website)

# Website-Repo für das Veröffentlichen daneben in dist/ (ist in .gitignore)
git clone https://github.com/jcolameo/bleugym-punch.git dist
```

Voraussetzungen: [Node.js](https://nodejs.org) ≥ 20 (Tests), [uv](https://docs.astral.sh/uv/) (Python-Tools),
optional [Claude Code](https://claude.com/claude-code). Spec-Kit-CLI (nur für `specify`-Befehle):
`uv tool install specify-cli --from "git+https://github.com/github/spec-kit.git@v1.4.8"`.
Die `/speckit-*`-Befehle für Claude liegen schon im Repo (`.claude/skills/`).

## Mit mehreren KI-Agenten (Herdr)

Regeln und Rollenverteilung für Claude Code, Codex und Abacus: **`AGENTS.md`**
(Codex liest sie automatisch, Claude Code über `CLAUDE.md`, Abacus: „Lies zuerst AGENTS.md").
Spec-Kit ist für Claude (`.claude/skills/`) und Codex (`.agents/skills/`) eingerichtet.

## Häufige Befehle

```bash
npm test                                           # Logik-Tests (node --test, keine Installation)
uv run --no-project --python 3.14 serve.py         # lokal per HTTPS fürs Handy (selbes WLAN)
```

Für Tests auf dem Handy reicht meist die Live-Version auf GitHub Pages (kein lokaler Server nötig).

## Veröffentlichen (GitHub Pages)

Nur Website-Dateien nach `dist/` kopieren und dort `main` pushen – nie `specs/`, `tools/`, `docs/`, `.specify/`:

```bash
cd dist && git pull --ff-only && cd ..
find dist -mindepth 1 -maxdepth 1 ! -name .git ! -name .nojekyll -exec rm -rf {} +
mkdir -p dist/spike/targets
cp index.html marker.html qr.html dist/ && cp -R src styles vendor dist/
cp spike/sheet.html dist/spike/
cp spike/targets/{gloves.mind,gloves.png,gloves-qr.mind,gloves-qr-shirt.png,gloves-qr-paper.png} dist/spike/targets/
cd dist && git add -A && git commit -m "…" && git push origin main
```

## Wo steht was

- Specs (Spec-Kit): `specs/001-punch-journey-mvp/` – `spec.md`, `plan.md`, **`tasks.md` (Fortschritt)**,
  `device-test.md` (Gerätetests)
- Grundregeln: `.specify/memory/constitution.md`
- Bild-Tracking-Spike: `docs/spike-image-tracking.md`
- Werkzeuge: `tools/compile-target/` (Bild → AR-Marker), `tools/halftone-qr/` (Motiv als Halbton-QR)

## Nur lokal (nicht im Repo)

`docs/PRODUCT_AUDIT.md` (interner Audit), `cert.pem`/`key.pem` (werden von `serve.py` neu erzeugt),
`dist/` (eigener Clone, siehe oben), `.specify/feature.json` (Spec-Kit erkennt das Feature am Branchnamen).
Den Audit bei Bedarf manuell übertragen (z. B. per USB oder Cloud).

## Stand (07.12.2026)

Phase 1–4 erledigt (Journey, Zeitrunde + Rekord, Fehlerfälle ohne Sackgasse), Bild-Tracking-Spike bestätigt.
Offen: Gerätetest T034, Phase 5 (Marker-Seite), Phase 6 (Messung), Phase 7 (Feinschliff),
Original-Druckdatei → Feature `002` (Merch-Motiv als Marker).
