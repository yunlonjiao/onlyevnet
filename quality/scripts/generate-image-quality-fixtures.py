"""Round66E: synthetic but content-shaped local fixtures for image-quality
tests: colorful illustration-like art, a fine-print price sheet, transparent
line art and opaque black-and-white line art. They are NOT real user uploads."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

out = Path(sys.argv[1] if len(sys.argv) > 1 else "test-results/image-quality-fixtures")
out.mkdir(parents=True, exist_ok=True)
font = lambda size, bold=False: ImageFont.truetype(r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc", size)
rng = np.random.default_rng(66)

def illustration():
    w, h = 2400, 1600
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    r = 35 + 180 * x / w + 45 * np.sin(y / 110)
    g = 35 + 120 * y / h + 55 * np.sin(x / 170 + 1.2)
    b = 105 + 110 * (1 - x / w) + 35 * np.cos((x + y) / 140)
    noise = rng.normal(0, 7, (h, w, 3)).astype(np.float32)
    image = Image.fromarray(np.clip(np.stack([r, g, b], axis=2) + noise, 0, 255).astype(np.uint8), "RGB")
    draw = ImageDraw.Draw(image, "RGBA")
    for i in range(75):
        cx, cy = int(rng.integers(0, w)), int(rng.integers(0, h))
        rad = int(rng.integers(22, 180))
        color = tuple(int(v) for v in rng.integers(80, 255, 3)) + (int(rng.integers(80, 200)),)
        kind = i % 3
        if kind == 0: draw.ellipse((cx-rad, cy-rad, cx+rad, cy+rad), fill=color, outline=(255,255,255,180), width=3)
        elif kind == 1: draw.polygon([(cx,cy-rad),(cx+rad,cy+rad//2),(cx-rad,cy+rad//2)], fill=color)
        else: draw.rounded_rectangle((cx-rad, cy-rad//2, cx+rad, cy+rad//2), radius=12, fill=color, outline=(20,20,30,160), width=3)
    draw.text((110, 95), "星海同人展 / ONLY EVENT", font=font(105, True), fill=(255, 252, 235))
    draw.text((115, 240), "彩色插画与细线混合测试 · 2400 × 1600", font=font(44), fill=(255, 255, 255))
    for i in range(20):
        xx = 120 + i * 110
        draw.line((xx, 1300, xx + 60, 1450), fill=(255, 250, 220, 190), width=7)
    image = image.filter(ImageFilter.GaussianBlur(0.35))
    image.save(out / "quality_illustration_2400x1600.png", optimize=False)

def price_sheet():
    w = h = 2000
    image = Image.new("RGB", (w, h), "#fffaf0")
    draw = ImageDraw.Draw(image)
    ink = "#1b1720"
    draw.rectangle((0, 0, w, 180), fill="#e34d79")
    draw.text((100, 44), "制品价目表 / PRICE LIST", font=font(78, True), fill="#ffffff")
    draw.text((104, 218), "社团 A-01 · 所有价格均为样张，仅用于图片清晰度测试", font=font(34), fill=ink)
    y = 310
    for i in range(24):
        if i % 2 == 0: draw.rectangle((80, y - 8, w - 80, y + 66), fill="#f7e7eb")
        draw.text((110, y), f"{i+1:02d}  原创插画集《夏夜航线》 · 全彩 32P / A4 / 骑马钉", font=font(29), fill=ink)
        draw.text((1540, y), f"¥{35 + (i * 7) % 45}", font=font(32, True), fill="#b02450")
        draw.line((80, y + 72, w - 80, y + 72), fill="#d7b9c3", width=2)
        y += 62
    draw.text((104, y + 20), "细小文字读测：限定特典随刊附赠，数量有限，以现场库存为准。请保留原图以便查看完整说明。", font=font(19), fill="#463d43")
    draw.text((104, y + 54), "FINE PRINT: This line is intentionally small; a 400px card thumbnail is not the detail/lightbox view.", font=font(17), fill="#6c5e64")
    image.save(out / "quality_price_text_2000x2000.png")

def transparent_lineart():
    size = 1600
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.ellipse((180, 100, 1420, 1340), outline=(25, 25, 35, 255), width=22)
    draw.ellipse((390, 330, 1210, 1110), fill=(245, 190, 82, 235), outline=(25, 25, 35, 255), width=18)
    for i in range(36):
        import math
        a = i * math.pi / 18
        x1, y1 = 800 + 470 * math.cos(a), 720 + 470 * math.sin(a)
        x2, y2 = 800 + 560 * math.cos(a), 720 + 560 * math.sin(a)
        draw.line((x1, y1, x2, y2), fill=(30, 42, 88, 255), width=14)
    draw.line((330, 1130, 610, 820, 820, 1050, 1060, 760, 1300, 1130), fill=(30, 42, 88, 255), width=24, joint="curve")
    draw.text((330, 1290), "透明线稿 · alpha", font=font(62, True), fill=(25, 25, 35, 255))
    # Hard alpha edges + antialiased diagonals verify that transparency survives.
    draw.rectangle((90, 90, 250, 250), fill=(230, 70, 120, 170))
    draw.polygon([(1300, 120), (1510, 300), (1300, 440), (1470, 530)], fill=(50, 150, 210, 210))
    image.save(out / "quality_transparent_lineart_1600x1600.png")

def opaque_lineart():
    w, h = 2000, 2400
    image = Image.new("RGB", (w, h), "#ffffff")
    draw = ImageDraw.Draw(image)
    draw.text((150, 120), "线稿 / LINE ART", font=font(72, True), fill="#15151d")
    for k in range(5):
        cx, cy, r = 520 + (k % 2) * 820, 760 + k * 210, 260 + k * 12
        draw.ellipse((cx-r, cy-r, cx+r, cy+r), outline="#15151d", width=12)
        for j in range(12):
            import math
            a = j * math.pi / 6
            draw.line((cx + r * 0.52 * math.cos(a), cy + r * 0.52 * math.sin(a), cx + r * 0.93 * math.cos(a), cy + r * 0.93 * math.sin(a)), fill="#15151d", width=7)
        for j in range(7):
            draw.arc((cx-r+40, cy-r+40, cx+r-40, cy+r-40), 15 + j * 45, 55 + j * 45, fill="#32415f", width=4)
    draw.text((150, 2260), "小字：线稿、交叉排线和细笔画在缩略图中的可读性需人工复核。", font=font(24), fill="#15151d")
    image.save(out / "quality_opaque_lineart_2000x2400.png")

illustration()
price_sheet()
transparent_lineart()
opaque_lineart()
print(out.resolve())
