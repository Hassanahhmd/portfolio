"""Makes the smaller copies of the project pictures that phones and small cards download.

Run it after adding pictures: python tools/small-pictures.py   (needs Pillow)
It writes each picture's size to data/image-sizes.json, and copies next to it in t/ (320 px wide),
s/ (640) and m/ (1080, or the picture's own width when that is less: a lighter save of the same picture).
js/v3.js offers the browser these copies, and the picture itself when it is wider than 1080.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZES = ROOT / "data" / "image-sizes.json"
COPIES = (("t", 320, 70), ("s", 640, 74), ("m", 1080, 76))
LARGEST = COPIES[-1][0]
HEAVY_BYTES, LOWEST_QUALITY = 110_000, 60   # a busy facade is saved a little softer rather than heavy


def project_pictures() -> set[str]:
    """Every picture that data/projects.json names."""
    projects = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))["projects"]
    named = {src for p in projects for key in ("renders", "after", "drawings", "before") for src in p["media"].get(key) or []}
    named |= {pair[side] for p in projects for pair in p.get("pairs") or [] for side in ("before", "after")}
    return {src for src in named if src.endswith(".webp")}


def make_copies(src: str) -> int:
    """Writes the missing or outdated copies of one picture and says how many it made."""
    source, made = ROOT / src, 0
    with Image.open(source) as picture:
        for folder, limit, quality in COPIES:
            target = source.parent / folder / source.name
            width = min(limit, picture.width)
            if (width < limit and (folder != LARGEST or width <= COPIES[-2][1])) or (target.exists() and target.stat().st_mtime >= source.stat().st_mtime):
                continue
            target.parent.mkdir(exist_ok=True)
            height = round(picture.height * width / picture.width)
            copy = picture.convert("RGB").resize((width, height), Image.LANCZOS)
            copy.save(target, "WEBP", quality=quality, method=6)
            while target.stat().st_size > HEAVY_BYTES and quality > LOWEST_QUALITY:
                quality = max(quality - 6, LOWEST_QUALITY)
                copy.save(target, "WEBP", quality=quality, method=6)
            if width == picture.width and target.stat().st_size >= source.stat().st_size:
                target.write_bytes(source.read_bytes())   # already lighter than a new save
            made += 1
    return made


def main() -> None:
    sizes = json.loads(SIZES.read_text(encoding="utf-8"))
    pictures = sorted(set(sizes) | project_pictures())
    measured = {}
    for src in pictures:
        with Image.open(ROOT / src) as picture:
            measured[src] = list(picture.size)
    if measured != sizes:
        SIZES.write_text(json.dumps(measured, indent=2) + "\n", encoding="utf-8")
    with ProcessPoolExecutor(max_workers=4) as pool:
        made = sum(pool.map(make_copies, [src for src in pictures if src.endswith(".webp")]))
    print(f"{len(pictures)} pictures, {made} copies made")


if __name__ == "__main__":
    main()
