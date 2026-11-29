"""Writes the elf face images from assets/images/faces/face-crops.js.

Each entry is a circle (cx, cy, r) on an original photo; the square around it
becomes assets/images/faces/web/<name>.jpg (320 × 320). Parts of the square
outside the photo are filled with the photo's edge colours.

Mood photos: a folder faces/<name>/ with e.g. happy.jpg, sad.jpg is picked up
automatically. Each photo gets a `moods` entry (a centred circle to start with,
fine-tune it in tools/face-cropper.html) and becomes web/<name>/<mood>.jpg.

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
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp"}
HEADER = (
    "// Face crops for the elves: a circle (centre cx/cy, radius r, in pixels of the original\n"
    "// photo `file`). Edit with tools/face-cropper.html, apply with scripts/crop-faces.py.\n"
)


def load_crops() -> dict:
    text = (FACES / "face-crops.js").read_text(encoding="utf-8")
    match = re.search(r"window\.FACE_CROPS\s*=\s*(\{.*\})\s*;?\s*$", text, re.S)
    if not match:
        sys.exit("face-crops.js: no `window.FACE_CROPS = {…}` found")
    return json.loads(match.group(1))


def image_size(path: Path) -> tuple[int, int]:
    out = subprocess.run(
        ["magick", "identify", "-auto-orient", "-format", "%w %h", f"{path}[0]"],
        check=True, capture_output=True, text=True,
    ).stdout.split()
    return int(out[0]), int(out[1])


def scan(crops: dict) -> list[str]:
    """Adds a `moods` entry for every photo in faces/<name>/ that has none yet."""
    added = []
    for folder in sorted(p for p in FACES.iterdir() if p.is_dir() and p.name != "web"):
        name = folder.name
        if name not in crops:
            print(f"{folder.name}/: no face in face-crops.js with that name, skipped")
            continue
        moods = crops[name].setdefault("moods", {})
        for photo in sorted(folder.iterdir()):
            mood = photo.stem.lower()
            if photo.suffix.lower() not in IMAGE_TYPES or mood in moods:
                continue
            w, h = image_size(photo)
            moods[mood] = {
                "file": f"{name}/{photo.name}",
                "cx": round(w / 2), "cy": round(h * 0.42), "r": round(min(w, h) * 0.42),
            }
            added.append(f"{name}/{mood}")
        if not moods:
            del crops[name]["moods"]
    return added


def save_crops(crops: dict) -> None:
    text = HEADER + f"window.FACE_CROPS = {json.dumps(crops, indent=2, ensure_ascii=False)};\n"
    (FACES / "face-crops.js").write_text(text, encoding="utf-8")


def crop(name: str, entry: dict, out_dir: Path) -> Path:
    source = FACES / entry["file"]
    if not source.exists():
        sys.exit(f"{name}: missing {source}")
    side = 2 * float(entry["r"])
    left = float(entry["cx"]) - side / 2
    top = float(entry["cy"]) - side / 2
    target = out_dir / f"{name}.jpg"
    target.parent.mkdir(parents=True, exist_ok=True)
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
    added = scan(crops)
    if added:
        save_crops(crops)
        print(f"face-crops.js: new moods {', '.join(added)} (fine-tune them in tools/face-cropper.html)")
    names = args or list(crops)
    for name in names:
        if name not in crops:
            sys.exit(f"Unknown name: {name} (known: {', '.join(crops)})")
        print(f"{name}: {crop(name, crops[name], out_dir)}")
        for mood, entry in crops[name].get("moods", {}).items():
            print(f"{name}/{mood}: {crop(f'{name}/{mood}', entry, out_dir)}")


if __name__ == "__main__":
    main()
