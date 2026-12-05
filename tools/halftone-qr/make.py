"""Halbton-QR: ein Bild, das gleichzeitig ein QR-Code ist.

Prinzip (nach Chu et al., "Halftone QR Codes", 2013): Jedes QR-Modul wird in n×n Unterpixel geteilt.
Nur das mittlere Unterpixel trägt das QR-Bit (dort tastet der Scanner ab); die übrigen zeigen das
gerasterte Bild. Positions-, Ausrichtungs- und Taktmuster bleiben voll, damit der Code gefunden wird.

Start:
  uv run --no-project --python 3.14 --with qrcode --with pillow --with numpy --with zxing-cpp \\
      tools/halftone-qr/make.py --url "https://…/?ar=mindar" --img spike/targets/gloves.png --out spike/targets

Erzeugt <name>-shirt.png (hell auf dunkel, invertierter QR) und <name>-paper.png (dunkel auf hell)
und prüft beide mit dem ZXing-QR-Leser (auch verkleinert und unscharf).
"""
import argparse
import os

import numpy as np
import zxingcpp
import qrcode
from PIL import Image, ImageFilter

p = argparse.ArgumentParser()
p.add_argument("--url", required=True)
p.add_argument("--img", required=True)
p.add_argument("--out", required=True)
p.add_argument("--name", default="gloves-qr")
p.add_argument("--sub", type=int, default=3, help="Unterpixel pro Modulseite (3 = 1/9 der Fläche ist QR)")
p.add_argument("--px", type=int, default=8, help="Pixel pro Unterpixel")
p.add_argument("--ink", default="#e9dcc0", help="Druckfarbe (hell, wie der Print)")
p.add_argument("--bg", default="#1c1c1c", help="Untergrund (Shirt)")
a = p.parse_args()

# --- QR-Matrix (Fehlerkorrektur H = 30 %, damit das Bild Platz hat) ---
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, border=0)
qr.add_data(a.url)
qr.make(fit=True)
M = np.array(qr.get_matrix(), dtype=bool)  # True = dunkles Modul
N = M.shape[0]
version = qr.version

# Funktionsmuster markieren (werden voll gezeichnet)
func = np.zeros_like(M)
for (r, c) in [(0, 0), (0, N - 7), (N - 7, 0)]:
    func[max(r - 1, 0):r + 8, max(c - 1, 0):c + 8] = True  # Finder + Trennzone
func[6, :] = True
func[:, 6] = True  # Taktmuster
from qrcode import util
for r in util.pattern_position(version):
    for c in util.pattern_position(version):
        if not func[r, c]:
            func[r - 2:r + 3, c - 2:c + 3] = True  # Ausrichtungsmuster

# --- Bild: Motiv mittig in quadratische Fläche (hell = Druck) ---
S = a.sub
src = Image.open(a.img).convert("L")
side = N * S
canvas = Image.new("L", (side, side), 0)
scale = side / max(src.size) * 0.98
motif = src.resize((max(1, int(src.width * scale)), max(1, int(src.height * scale))), Image.LANCZOS)
canvas.paste(motif, ((side - motif.width) // 2, (side - motif.height) // 2))
# Floyd-Steinberg-Raster → True = Druck (hell)
ink = np.array(canvas.convert("1", dither=Image.Dither.FLOYDSTEINBERG)) > 0

# --- Zusammensetzen: eine Maske, True = "gedruckt" ---
# Maske = dunkles QR-Modul (Modulmitte / Funktionsmuster) bzw. Motiv-Linie (übrige Unterpixel).
# Papier: gedruckt = dunkel auf hell → normaler QR.  Shirt: gedruckt = hell auf dunkel → exakt das
# Farbnegativ = invertierter QR. Ruhezone ist in beiden Fällen "nicht gedruckt".
out = ink.copy()
for r in range(N):
    for c in range(N):
        bit = bool(M[r, c])
        block = out[r * S:(r + 1) * S, c * S:(c + 1) * S]
        if func[r, c]:
            block[:, :] = bit
        else:
            m = S // 2
            block[m, m] = bit

Q = 4 * S  # Ruhezone 4 Module
full = np.zeros((side + 2 * Q, side + 2 * Q), dtype=bool)
full[Q:Q + side, Q:Q + side] = out


def render(mask, fg, bg):
    big = np.kron(mask, np.ones((a.px, a.px), dtype=bool))
    img = Image.new("RGB", big.shape[::-1], bg)
    img.paste(Image.new("RGB", img.size, fg), mask=Image.fromarray((big * 255).astype(np.uint8)))
    return img


os.makedirs(a.out, exist_ok=True)
shirt = render(full, a.ink, a.bg)
# Papier-Variante: gleiche Maske, dunkel auf hell → normaler QR
paper = render(full, "#111111", "#f4efe4")
paths = {k: os.path.join(a.out, f"{a.name}-{k}.png") for k in ("shirt", "paper")}
shirt.save(paths["shirt"])
paper.save(paths["paper"])


# --- Prüfen: kann ein QR-Leser die Bilder lesen? ---
def decode(pil, invert):
    g = np.array(pil.convert("L"))
    if invert:
        g = 255 - g
    res = zxingcpp.read_barcodes(g, formats=zxingcpp.BarcodeFormat.QRCode, try_invert=False)
    return res[0].text if res else None


print(f"QR-Version {version}, {N}×{N} Module, Bild {shirt.size[0]}×{shirt.size[1]} px")
for k, img in (("shirt", shirt), ("paper", paper)):
    rows = []
    for label, im in [
        ("voll", img),
        ("50 %", img.resize((img.width // 2, img.height // 2), Image.LANCZOS)),
        ("30 % + unscharf", img.resize((int(img.width * .3), int(img.height * .3)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))),
    ]:
        direct = decode(im, invert=False) == a.url
        inv = decode(im, invert=True) == a.url
        rows.append(f"{label}: direkt {'✅' if direct else '❌'} / invertiert {'✅' if inv else '❌'}")
    print(f"{paths[k]}\n  " + "\n  ".join(rows))
