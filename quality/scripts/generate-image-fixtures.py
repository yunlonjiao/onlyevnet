"""Generate deterministic JPEGs for Round64I (not committed to git)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

out = Path(sys.argv[1] if len(sys.argv) > 1 else "test-results/image-fixtures")
out.mkdir(parents=True, exist_ok=True)
sizes = [(800, 800), (1200, 1600), (2000, 3000), (3000, 2000)]

def make(w, h, path, scale=1.0):
    iw, ih = int(w * scale), int(h * scale)
    image = Image.new("RGB", (iw, ih))
    pixels = image.load()
    for y in range(ih):
        for x in range(0, iw, 1):
            r = int(80 + 120 * x / max(1, iw - 1) + 25 * ((x // 97 + y // 89) % 2))
            g = int(55 + 145 * y / max(1, ih - 1))
            b = int(130 + 70 * ((x + y) / max(1, iw + ih - 2)))
            pixels[x, y] = (min(255, r), min(255, g), min(255, b))
    draw = ImageDraw.Draw(image)
    for k in range(12):
        x0 = int((k * 0.11) * iw) % max(1, iw - 32)
        y0 = int((k * 0.17) * ih) % max(1, ih - 32)
        r = int(min(iw, ih) * (0.035 + (k % 3) * 0.02))
        draw.ellipse((x0, y0, min(iw, x0 + r), min(ih, y0 + r)), fill=(245, 210, 150))
    image = image.filter(ImageFilter.GaussianBlur(max(1, iw // 280)))
    image.save(path, "JPEG", quality=84, optimize=True, progressive=False)

for w, h in sizes:
    make(w, h, out / f"original_{w}x{h}.jpg")
    make(w, h, out / f"thumb_400_{w}x{h}.jpg", 400 / w)
print(out.resolve())
