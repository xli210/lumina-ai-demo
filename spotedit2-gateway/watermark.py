"""Free-tier watermark, identical to Face Studio's and HeadSwap's (copied from headswap serverless/runpod_handler.py)."""
import os

# ------------------------------------------------------------------ free-tier watermark (as face-studio-v5)
WATERMARK_TEXT = "NanoPocket.ai"
WATERMARK_OPACITY = 0.16        # white fill (HeadSwap uses 0.25); the dark outline is 0.5 of this
WATERMARK_ANGLE = -30           # PIL degrees: negative turns clockwise, text runs down to the right
_font_path = None     # resolved once, then reused


def _font(size):
    """DejaVu Sans Bold from matplotlib's data (the image has no system fonts), as face-studio-v5 uses."""
    global _font_path
    from PIL import ImageFont
    if _font_path is None:
        import importlib.util
        candidates = [os.environ.get("WATERMARK_FONT", "")]
        spec = importlib.util.find_spec("matplotlib")
        if spec and spec.origin:
            candidates.append(os.path.join(os.path.dirname(spec.origin), "mpl-data", "fonts", "ttf",
                                           "DejaVuSans-Bold.ttf"))
        candidates += ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                       "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
                       r"C:\Windows\Fonts\arialbd.ttf"]
        _font_path = next((p for p in candidates if p and os.path.isfile(p)), "")
        print(f"[spotedit] watermark font: {_font_path or 'Pillow built-in'}", flush=True)
    if _font_path:
        return ImageFont.truetype(_font_path, size)
    return ImageFont.load_default(size=size)


def apply_watermark(pil):
    """Tile WATERMARK_TEXT diagonally over the whole image in brick-offset rows: text 1/14 of the short side, white
    at 25 % with a faint dark outline, turned 30 degrees clockwise. Identical to face-studio-v5's free-tier mark."""
    import math
    from PIL import Image, ImageDraw

    base = pil.convert("RGBA")
    w, h = base.size
    size = max(18, int(min(w, h) / 14))
    font = _font(size)
    stroke = max(1, size // 18)
    left, top, right, bottom = font.getbbox(WATERMARK_TEXT, stroke_width=stroke)
    tw, th = right - left, bottom - top
    step_x, step_y = int(tw * 1.6), int(th * 4.0)
    stamp = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(stamp).text(
        (-left, -top), WATERMARK_TEXT, font=font,
        fill=(255, 255, 255, round(255 * WATERMARK_OPACITY)),
        stroke_width=stroke, stroke_fill=(0, 0, 0, round(255 * WATERMARK_OPACITY * 0.5)))
    stamp = stamp.rotate(WATERMARK_ANGLE, resample=Image.BICUBIC, expand=True)
    sw, sh = stamp.size
    a = math.radians(WATERMARK_ANGLE)
    cos_a, sin_a = math.cos(a), math.sin(a)
    reach = math.hypot(w, h) / 2 + max(sw, sh)
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rows = int(reach // step_y) + 1
    cols = int(reach // step_x) + 2
    for r in range(-rows, rows + 1):
        offset = (step_x // 2) * (r % 2)
        for c in range(-cols, cols + 1):
            u, v = c * step_x + offset, r * step_y
            cx = w / 2 + u * cos_a + v * sin_a
            cy = h / 2 - u * sin_a + v * cos_a
            x0, y0 = round(cx - sw / 2), round(cy - sh / 2)
            sx, sy = max(0, -x0), max(0, -y0)             # alpha_composite refuses negative destinations
            ex, ey = min(sw, w - x0), min(sh, h - y0)
            if ex > sx and ey > sy:
                overlay.alpha_composite(stamp, dest=(x0 + sx, y0 + sy), source=(sx, sy, ex, ey))
    return Image.alpha_composite(base, overlay).convert("RGB")
