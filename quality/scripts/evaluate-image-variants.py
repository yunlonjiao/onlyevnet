"""Round66E: measure generated variants against resized originals and verify
alpha/aspect preservation. Results are local metrics for representative
synthetic fixtures, not a claim about real uploads or perceptual perfection."""
import json
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image

originals = Path(sys.argv[1] if len(sys.argv) > 1 else "test-results/image-quality-fixtures")
variants = Path(sys.argv[2] if len(sys.argv) > 2 else "test-results/image-quality-variants")
out = Path(sys.argv[3] if len(sys.argv) > 3 else "tools/image-quality-probe.json")
manifest = json.loads((variants / "manifest.json").read_text(encoding="utf-8"))
rows = []
for asset in manifest["assets"]:
    with Image.open(originals / asset["original"]) as source:
        src = source.convert("RGBA")
    for variant in asset["variants"]:
        with Image.open(variants / variant["file"]) as v:
            work = v.convert("RGBA")
        reference = src.resize(work.size, Image.Resampling.LANCZOS)
        a = np.asarray(reference).astype(np.float32)
        b = np.asarray(work).astype(np.float32)
        mse = float(np.mean((a - b) ** 2))
        psnr = None if mse == 0 else round(10 * math.log10(255 * 255 / mse), 2)
        alpha_src = a[:, :, 3]
        alpha_out = b[:, :, 3]
        has_alpha = bool(np.any(alpha_src < 255) or np.any(alpha_out < 255))
        row = {"id": asset["id"], "file": variant["file"], "originalBytes": asset["originalBytes"],
               "variantBytes": variant["bytes"], "byteRatio": round(variant["bytes"] / asset["originalBytes"], 4),
               "originalWidth": asset["originalWidth"], "originalHeight": asset["originalHeight"],
               "variantWidth": variant["encodedWidth"], "variantHeight": variant["encodedHeight"],
               "aspectErrorPx": round(abs(variant["encodedWidth"] / variant["encodedHeight"] - asset["originalWidth"] / asset["originalHeight"]) * asset["originalHeight"], 3),
               "psnrDbVsDownscaledOriginal": psnr, "hasTransparency": has_alpha,
               "alphaMeanAbsDiff": round(float(np.mean(np.abs(alpha_src - alpha_out))), 3) if has_alpha else 0,
               "originalOpaqueFraction": round(float(np.mean(alpha_src == 255)), 5) if has_alpha else 1,
               "variantOpaqueFraction": round(float(np.mean(alpha_out == 255)), 5) if has_alpha else 1}
        rows.append(row)
report = {"generatedBy": "quality/scripts/evaluate-image-variants.py",
          "scope": "Synthetic content-shaped fixtures: colorful illustration, fine-print price sheet, transparent line art, opaque line art; not real uploads",
          "quality": manifest["quality"], "format": manifest["format"], "rows": rows}
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(report, ensure_ascii=False, indent=1))
