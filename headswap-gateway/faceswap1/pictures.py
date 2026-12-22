"""Picture work of the FaceSwap Pro gateway: the free-account mark and the refined edges.

Everything streams through libvips, a strip at a time, between files on disk: a 16 MP PNG costs tens of MB here, not
hundreds (this runs inside a 512 MB service it shares). One picture at a time, together with SpotEdit 2.0's marking.
"""
import io

from spotedit2.watermark import _ONE_AT_A_TIME, _layout

SIDE = 4096          # the model's own limit: photo and result then match pixel by pixel


def _vips():
    import pyvips
    pyvips.cache_set_max(0)
    pyvips.concurrency_set(1)
    return pyvips


def _rgb(im):
    if im.interpretation != "srgb" or im.bands not in (3, 4):
        im = im.colourspace("srgb")
    return im.flatten() if im.hasalpha() else im


def _photo(vips, path, size):
    """the person's own photo as the model saw it: upright, and at the result's size"""
    w, h = size
    return _rgb(vips.Image.thumbnail(path, w, height=h, size="force")).cast("uchar")


def size_of(path):
    """(width, height) as the model sees the photo: upright, at most SIDE on the longer side"""
    vips = _vips()
    im = vips.Image.new_from_file(path, access="sequential")
    w, h = im.width, im.height
    if im.get_typeof("orientation") and im.get("orientation") >= 5:
        w, h = h, w
    k = min(1.0, SIDE / max(w, h))
    return max(1, round(w * k)), max(1, round(h * k))


def _marked(vips, im):
    stamp, places = _layout(im.width, im.height)
    whole = vips.Image.new_from_memory(stamp.tobytes(), stamp.width, stamp.height, 4, "uchar").copy(interpretation="srgb")
    tiles, xs, ys = [], [], []
    for (sx, sy, ex, ey), (x, y) in places:
        tiles.append(whole if (sx, sy, ex, ey) == (0, 0, stamp.width, stamp.height) else whole.crop(sx, sy, ex - sx, ey - sy))
        xs.append(x)
        ys.append(y)
    if not tiles:                       # the caller must never hand out a picture that was not marked
        raise RuntimeError("no place for the mark")
    out = im.composite(tiles, "over", x=xs, y=ys)
    return (out.extract_band(0, n=3) if out.bands > 3 else out).cast("uchar")


def mark(src, dst, like=None):
    """`src` with the NanoPocket.ai mark, as a high-quality JPEG in `dst`. like=(w, h): `src` is the original photo, brought
    to the result's size first, so both carry the mark at the same places."""
    with _ONE_AT_A_TIME:
        vips = _vips()
        im = _photo(vips, src, like) if like else _rgb(vips.Image.new_from_file(src, access="sequential"))
        _marked(vips, im).jpegsave(dst, Q=95, subsample_mode="off", keep="none")


def upright(src, dst, size):
    """the original photo at the result's size, as a high-quality JPEG"""
    with _ONE_AT_A_TIME:
        _photo(_vips(), src, size).jpegsave(dst, Q=95, subsample_mode="off", keep="none")


def blend(result, original, mask_png, x, y, dst):
    """The refined edges of the page, on the clean picture: mask = how much of the original at each point (white = all of it),
    a grey PNG whose top left corner is at (x, y). Everything outside the mask stays exactly as the model made it."""
    from PIL import Image
    m = Image.open(io.BytesIO(mask_png))
    if m.width * m.height > SIDE * SIDE:
        raise ValueError("mask too large")
    m = m.convert("L")
    with _ONE_AT_A_TIME:
        vips = _vips()
        a = _rgb(vips.Image.new_from_file(result, access="sequential"))
        w, h = a.width, a.height
        if x < 0 or y < 0 or x + m.width > w or y + m.height > h:
            raise ValueError("mask outside the picture")
        k = vips.Image.new_from_memory(m.tobytes(), m.width, m.height, 1, "uchar").embed(x, y, w, h)
        k.ifthenelse(_photo(vips, original, (w, h)), a, blend=True).cast("uchar").pngsave(dst, compression=3, keep="none")
