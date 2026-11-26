"""Writes the elf face images from assets/images/faces/face-crops.js.

Each entry is a circle (cx, cy, r) on an original photo; the square around it
becomes assets/images/faces/web/<name>.jpg (320 × 320). Parts of the square
outside the photo are filled with the photo's edge colours.

    uv run --no-project python scripts/crop-faces.py            # all faces
    uv run --no-project python scripts/crop-faces.py toni lukas # only these
    uv run --no-project python scripts/crop-faces.py --out /tmp/preview
"""

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

FACES = Path(__file__).resolve().parent.parent / "assets" / "images" / "faces"
SIZE = 320


def load_crops() -> dict:
    text = (FACES / "face-crops.js").read_text(encoding="utf-8")
    match = re.search(r"window\.FACE_CROPS\s*=\s*(\{.*\})\s*;?\s*$", text, re.S)
    if not match:
        sys.exit("face-crops.js: no `window.FACE_CROPS = {…}` found")
    return json.loads(match.group(1))


def crop(name: str, entry: dict, out_dir: Path) -> Path:
    source = FACES / entry["file"]
    if not source.exists():
        sys.exit(f"{name}: missing {source}")
    side = 2 * float(entry["r"])
    left = float(entry["cx"]) - side / 2
    top = float(entry["cy"]) - side / 2
    target = out_dir / f"{name}.jpg"
    subprocess.run(
        [
            "magick", str(source),
            "-auto-orient", "-strip", "-background", "white", "-flatten",
            "-virtual-pixel", "edge",
            "-set", "option:distort:viewport", f"{side:.0f}x{side:.0f}{left:+.0f}{top:+.0f}",
            "-filter", "Lanczos", "-distort", "SRT", "0", "+repage",
            "-resize", f"{SIZE}x{SIZE}!", "-quality", "86", str(target),
        ],
        check=True,
    )
    return target


def main() -> None:
    if not shutil.which("magick"):
        sys.exit("ImageMagick (magick) is needed: brew install imagemagick")
    args = sys.argv[1:]
    out_dir = FACES / "web"
    if "--out" in args:
        i = args.index("--out")
        out_dir = Path(args[i + 1])
        del args[i : i + 2]
    out_dir.mkdir(parents=True, exist_ok=True)
    crops = load_crops()
    names = args or list(crops)
    for name in names:
        if name not in crops:
            sys.exit(f"Unknown name: {name} (known: {', '.join(crops)})")
        print(f"{name}: {crop(name, crops[name], out_dir)}")


if __name__ == "__main__":
    main()
