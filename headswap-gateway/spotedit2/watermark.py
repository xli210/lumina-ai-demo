"""Free-tier watermark, identical to Face Studio's and HeadSwap's (copied from headswap serverless/runpod_handler.py).

mark_jpeg() draws it on a JPEG without holding the whole picture in memory (libvips, a strip at a time), so a 60 MP result
costs tens of MB here instead of about a GB: this runs inside the HeadSwap Pro gateway, a 512 MB instance it shares.
apply_watermark() is the same mark on a PIL image (the reference; used only if libvips is missing).
"""
import math
import os
import threading

# ------------------------------------------------------------------ free-tier watermark (as face-studio-v5)
WATERMARK_TEXT = "NanoPocket.ai"
WATERMARK_OPACITY = 0.16        # white fill (HeadSwap uses 0.25); the dark outline is 0.5 of this
WATERMARK_ANGLE = -30           # PIL degrees: negative turns clockwise, text runs down to the right
_font_path = None     # resolved once, then reused
_ONE_AT_A_TIME = threading.Lock()   # one picture marked at a time: memory stays flat however many are asked for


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


def _layout(w, h):
    """The stamp (PIL RGBA: the text, turned) and where its visible parts go: [((sx, sy, ex, ey) in the stamp, (x, y))].
    Text 1/14 of the short side, brick-offset rows, turned 30 degrees clockwise, tiled from the centre outwards."""
    from PIL import Image, ImageDraw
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
    rows = int(reach // step_y) + 1
    cols = int(reach // step_x) + 2
    places = []
    for r in range(-rows, rows + 1):
        offset = (step_x // 2) * (r % 2)
        for c in range(-cols, cols + 1):
            u, v = c * step_x + offset, r * step_y
            cx = w / 2 + u * cos_a + v * sin_a
            cy = h / 2 - u * sin_a + v * cos_a
            x0, y0 = round(cx - sw / 2), round(cy - sh / 2)
            sx, sy = max(0, -x0), max(0, -y0)             # only the part inside the picture
            ex, ey = min(sw, w - x0), min(sh, h - y0)
            if ex > sx and ey > sy:
                places.append(((sx, sy, ex, ey), (x0 + sx, y0 + sy)))
    return stamp, places


def apply_watermark(pil):
    """The mark on a PIL image (holds the whole picture several times over: for small pictures and as the reference)."""
    from PIL import Image
    base = pil.convert("RGBA")
    w, h = base.size
    stamp, places = _layout(w, h)
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for (sx, sy, ex, ey), dest in places:
        overlay.alpha_composite(stamp, dest=dest, source=(sx, sy, ex, ey))
    return Image.alpha_composite(base, overlay).convert("RGB")


def mark_jpeg(data: bytes) -> bytes:
    """A JPEG with the mark, as a high-quality JPEG (quality 95, no chroma subsampling, colour profile kept, other
    metadata not), streamed through libvips. Falls back to PIL when libvips is not installed."""
    with _ONE_AT_A_TIME:
        try:
            import pyvips
        except Exception:  # noqa: BLE001  (no libvips: the PIL way, which holds the picture in memory)
            return _mark_jpeg_pil(data)
        pyvips.cache_set_max(0)
        pyvips.concurrency_set(1)               # one worker thread: a strip at a time (the service has half a CPU anyway)
        im = pyvips.Image.new_from_buffer(data, "", access="sequential")
        if im.interpretation not in ("srgb", "rgb") or im.bands not in (3, 4):
            im = im.colourspace("srgb")
        if im.hasalpha():
            im = im.flatten()
        stamp, places = _layout(im.width, im.height)
        # one copy of the stamp; each place uses a view of the part of it inside the picture (no copies)
        whole = pyvips.Image.new_from_memory(stamp.tobytes(), stamp.width, stamp.height, 4, "uchar").copy(interpretation="srgb")
        tiles, xs, ys = [], [], []
        for (sx, sy, ex, ey), (x, y) in places:
            tiles.append(whole if (sx, sy, ex, ey) == (0, 0, stamp.width, stamp.height) else whole.crop(sx, sy, ex - sx, ey - sy))
            xs.append(x)
            ys.append(y)
        out = im.composite(tiles, "over", x=xs, y=ys) if tiles else im
        if out.bands > 3:
            out = out.extract_band(0, n=3)
        out = out.cast("uchar")
        try:
            return out.jpegsave_buffer(Q=95, subsample_mode="off", keep="icc")
        except pyvips.Error:                     # libvips before 8.15: no "keep"
            return out.jpegsave_buffer(Q=95, subsample_mode="off", strip=True)


def _mark_jpeg_pil(data):
    import io
    from PIL import Image
    im = Image.open(io.BytesIO(data))
    icc = im.info.get("icc_profile")
    out = io.BytesIO()
    apply_watermark(im.convert("RGB")).save(out, "JPEG", quality=95, subsampling=0, **({"icc_profile": icc} if icc else {}))
    return out.getvalue()
