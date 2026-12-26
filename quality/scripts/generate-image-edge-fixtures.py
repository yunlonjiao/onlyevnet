"""Round66L: local orientation/color boundary fixtures (synthetic, test only)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
out=Path(sys.argv[1] if len(sys.argv)>1 else 'test-results/image-edge-fixtures');out.mkdir(parents=True,exist_ok=True)
# Stored pixels are 1200×800; EXIF Orientation=6 means display is rotated 90° CW → 800×1200.
orientation=Image.new('RGB',(1200,800),'#204a87');draw=ImageDraw.Draw(orientation)
draw.rectangle((0,0,1199,119),fill='#ff5a5f');draw.text((40,30),'EXIF ORIENTATION 6 — stored 1200×800',fill='white')
draw.rectangle((0,340,159,799),fill='#35c46f');draw.text((190,350),'TOP-OF-DISPLAY EDGE SHOULD COME FROM LEFT STORE',fill='white')
exif=Image.Exif();exif[274]=6
orientation.save(out/'edge_exif_orientation6_1200x800.jpg',quality=90,exif=exif)
# Embedded sRGB and Display-P3 profiles with saturated patches.
srgb=Image.new('RGB',(1200,800),'#cc3366');d=ImageDraw.Draw(srgb);d.rectangle((0,0,1199,199),fill='#ff3b30');d.rectangle((0,600,399,799),fill='#101018');d.text((420,290),'sRGB #cc3366',fill='white')
srgb.save(out/'edge_srgb_patches_1200x800.png')
profile=Path(r'C:\Windows\System32\spool\drivers\color\TPLCD_1659_DisplayP3.icm')
if profile.exists():
    p3=Image.new('RGB',(1200,800),'#cc3366');d=ImageDraw.Draw(p3);d.rectangle((0,0,1199,199),fill='#ff3b30');d.rectangle((0,600,399,799),fill='#101018');d.text((420,290),'Display-P3 tagged #cc3366',fill='white')
    p3.save(out/'edge_p3_patches_1200x800.png',icc_profile=profile.read_bytes())
print(out.resolve())
