#!/usr/bin/env python3
"""Turn a reviewed local photo or video into a warm illustrated WebP."""

import argparse
import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageFilter, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = (ROOT / "assets" / "source").resolve()
OUTPUT_DIR = ROOT / "public" / "assets" / "illustrated"
FRAME_SIZE = (640, 480)
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp"}
VIDEO_TYPES = {".mp4", ".mov", ".m4v"}


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    if not slug:
        raise ValueError("The output name must contain a letter or number.")
    return slug


def inside_source_dir(path: Path) -> Path:
    resolved = path.resolve()
    try:
        resolved.relative_to(SOURCE_DIR)
    except ValueError as error:
        raise ValueError("Choose a media file inside assets/source.") from error
    if not resolved.is_file():
        raise FileNotFoundError(f"Media file does not exist: {resolved}")
    return resolved


def illustrated(image: Image.Image) -> Image.Image:
    image = ImageOps.pad(
        image.convert("RGB"),
        FRAME_SIZE,
        method=Image.Resampling.LANCZOS,
        color="#fbf6eb",
    )
    softened = image.filter(ImageFilter.SMOOTH_MORE).filter(ImageFilter.EDGE_ENHANCE)
    colour = softened.quantize(colors=12, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    colour = Image.blend(colour, Image.new("RGB", FRAME_SIZE, "#f5e8d1"), 0.1)

    edges = ImageOps.autocontrast(image.filter(ImageFilter.FIND_EDGES).convert("L"), cutoff=2)
    edges = edges.filter(ImageFilter.MedianFilter(size=3))
    ink_mask = edges.point(lambda value: 160 if value > 70 else 0)
    ink = Image.new("RGB", FRAME_SIZE, "#44362f")
    return Image.composite(ink, colour, ink_mask)


def video_frames(source: Path, start: float, duration: float) -> list[Image.Image]:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory(prefix="dog-illustration-") as temporary:
        pattern = str(Path(temporary) / "frame-%03d.png")
        command = [
            ffmpeg,
            "-hide_banner",
            "-loglevel",
            "error",
            "-ss",
            str(start),
            "-i",
            str(source),
            "-t",
            str(duration),
            "-an",
            "-vf",
            "fps=4,scale=640:480:force_original_aspect_ratio=decrease,pad=640:480:(ow-iw)/2:(oh-ih)/2:color=0xFBF6EB",
            "-frames:v",
            "12",
            pattern,
        ]
        subprocess.run(command, check=True, capture_output=True, text=True)
        paths = sorted(Path(temporary).glob("frame-*.png"))
        if not paths:
            raise RuntimeError("No frames were extracted. Check the clip time and try again.")
        return [illustrated(Image.open(path)) for path in paths]


def photo_frame(source: Path) -> list[Image.Image]:
    with Image.open(source) as image:
        return [illustrated(image)]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Reviewed file from assets/source")
    parser.add_argument("--name", required=True, help="Short output name, for example rio-walk")
    parser.add_argument("--start", type=float, default=0, help="Video start time in seconds")
    parser.add_argument("--duration", type=float, default=2.5, help="Animated loop length in seconds")
    args = parser.parse_args()

    source = inside_source_dir(args.source if args.source.is_absolute() else ROOT / args.source)
    slug = slugify(args.name)
    suffix = source.suffix.lower()
    if suffix in VIDEO_TYPES:
        if args.start < 0 or args.duration <= 0 or args.duration > 8:
            parser.error("Video start must be non-negative and duration must be between 0 and 8 seconds.")
        frames = video_frames(source, args.start, args.duration)
    elif suffix in IMAGE_TYPES:
        frames = photo_frame(source)
    else:
        parser.error(f"Unsupported media type: {suffix}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output = OUTPUT_DIR / f"{slug}.webp"
    if len(frames) == 1:
        frames[0].save(output, "WEBP", quality=84, method=6)
    else:
        frames[0].save(
            output,
            "WEBP",
            save_all=True,
            append_images=frames[1:],
            duration=250,
            loop=0,
            quality=82,
            method=6,
        )
    print(f"Illustration saved: {output.relative_to(ROOT)} ({len(frames)} frame(s), no audio)")


if __name__ == "__main__":
    main()
