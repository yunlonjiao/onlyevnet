"""Round66D prototype: create width-constrained WebP derivatives from local
images without touching originals. This is a measurement prototype, not wired
into upload/R2. Aspect ratio and alpha are preserved; originals stay on disk."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument("--input", required=True)
parser.add_argument("--output", required=True)
parser.add_argument("--widths", default="400")
parser.add_argument("--quality", type=int, default=82)
parser.add_argument("--all", action="store_true")
args = parser.parse_args()
source = Path(args.input)
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
widths = [int(value) for value in args.widths.split(",") if value]
exts = {".jpg", ".jpeg", ".png", ".webp"}
files = sorted(p for p in source.iterdir() if p.is_file() and p.suffix.lower() in exts and (args.all or p.name.startswith("original_")))
manifest = {"prototype": "generate-image-variants.py", "quality": args.quality, "format": "image/webp", "originalsUntouched": True, "assets": []}
for path in files:
    with Image.open(path) as opened:
        image = ImageOps.exif_transpose(opened)
        has_alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
        work = image.convert("RGBA" if has_alpha else "RGB")
        original_size = list(work.size)
        entry = {"id": path.name, "original": path.name, "originalBytes": path.stat().st_size,
                 "originalWidth": original_size[0], "originalHeight": original_size[1],
                 "hasAlpha": has_alpha, "variants": []}
        for width in widths:
            if width >= original_size[0]:
                variant = work.copy()
            else:
                height = max(1, round(original_size[1] * width / original_size[0]))
                variant = work.resize((width, height), Image.Resampling.LANCZOS)
            target = out / f"{path.stem}_w{width}.webp"
            options = {"quality": args.quality, "method": 6}
            if has_alpha:
                options["exact"] = True
                alpha = variant.getchannel("A")
                alpha_range = list(alpha.getextrema())
            else:
                alpha_range = None
            variant.save(target, "WEBP", **options)
            entry["variants"].append({"width": width, "file": target.name, "bytes": target.stat().st_size,
                                      "encodedWidth": variant.width, "encodedHeight": variant.height,
                                      "mode": "RGBA" if has_alpha else "RGB", "alphaExtrema": alpha_range})
        manifest["assets"].append(entry)
(out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"output": str(out.resolve()), "assets": len(manifest["assets"]), "variants": sum(len(x["variants"]) for x in manifest["assets"])}, ensure_ascii=False))
