"""Shared drawing helpers for the project cover generators.

Every cover is 2560x1536 and follows the same composition as the Anexa Soft
covers: brand gradient, app icon, title, tagline and pill chips on the left,
device art fanned on the right.
"""
import math

from _font import inter
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = inter()
W, H = 2560, 1536


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def _lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def background(inner, mid, outer, streak=None):
    """Radial brand gradient, rendered small and upscaled so it stays smooth."""
    sw, sh = 320, 192
    g = Image.new("RGB", (sw, sh))
    px = g.load()
    cx, cy = sw * 0.26, sh * 0.52
    maxd = math.hypot(sw, sh) * 0.86

    for y in range(sh):
        for x in range(sw):
            t = min(1.0, math.hypot(x - cx, y - cy) / maxd)
            px[x, y] = _lerp(inner, mid, t / 0.45) if t < 0.45 else _lerp(mid, outer, (t - 0.45) / 0.55)

    g = g.resize((W, H), Image.LANCZOS)

    if streak:
        glow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(glow).polygon([(1500, -200), (2800, 500), (2560, 1700), (1200, 900)], fill=26)
        g = Image.composite(Image.new("RGB", (W, H), streak), g, glow.filter(ImageFilter.GaussianBlur(220)))

    return g.convert("RGBA")


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius, fill=255)
    return m


def card(path, height, radius=46, border=(255, 255, 255, 70)):
    """A screenshot as a rounded card — for art that already has its own framing."""
    im = Image.open(path).convert("RGB")
    w = int(round(height * im.width / im.height))
    im = im.resize((w, height), Image.LANCZOS).convert("RGBA")
    im.putalpha(rounded_mask((w, height), radius))
    ImageDraw.Draw(im).rounded_rectangle([1, 1, w - 2, height - 2], radius, outline=border, width=3)
    return im


def phone(screen_path, height, bezel=20, radius=78):
    """Wraps a raw screenshot in a dark device bezel with a notch."""
    shot = Image.open(screen_path).convert("RGB")
    sw = int(round(height * shot.width / shot.height))
    shot = shot.resize((sw, height), Image.LANCZOS)
    shot.putalpha(rounded_mask(shot.size, radius - bezel))

    body = Image.new("RGBA", (sw + bezel * 2, height + bezel * 2), (0, 0, 0, 0))
    body.paste(Image.new("RGBA", body.size, (14, 16, 20, 255)), (0, 0), rounded_mask(body.size, radius))
    body.alpha_composite(shot, (bezel, bezel))

    d = ImageDraw.Draw(body)
    nw, nh = int(sw * 0.30), int(height * 0.028)
    nx = (body.width - nw) // 2
    d.rounded_rectangle([nx, bezel + 10, nx + nw, bezel + 10 + nh], nh // 2, fill=(14, 16, 20, 255))
    # Hairline highlight so the bezel reads as glass, not a flat black box
    d.rounded_rectangle([1, 1, body.width - 2, body.height - 2], radius, outline=(90, 98, 110, 140), width=2)
    return body


def drop(canvas, layer, xy, blur=52, alpha=130, offset=(16, 34)):
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    solid = Image.new("RGBA", layer.size, (0, 0, 0, alpha))
    solid.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha / 255)))
    sh.alpha_composite(solid, (xy[0] + offset[0], xy[1] + offset[1]))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    canvas.alpha_composite(layer, xy)


def rotated(layer, deg):
    return layer.rotate(deg, resample=Image.BICUBIC, expand=True)


def icon(canvas, path, xy, size=232, radius=54):
    im = Image.open(path).convert("RGBA").resize((size, size), Image.LANCZOS)
    im.putalpha(rounded_mask(im.size, radius))
    drop(canvas, im, xy, blur=36, alpha=155, offset=(0, 24))


def chips(canvas, items, x, y, fnt, gap=22):
    """Pills are drawn on their own layer so the translucent fill composites properly."""
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    for label in items:
        pw, ph = int(d.textlength(label, font=fnt)) + 66, 84
        d.rounded_rectangle([x, y, x + pw, y + ph], ph // 2, fill=(255, 255, 255, 40),
                            outline=(255, 255, 255, 85), width=2)
        d.text((x + 33, y + ph / 2 - 2), label, font=fnt, fill=(255, 255, 255, 245), anchor="lm")
        x += pw + gap

    canvas.alpha_composite(layer)


def title_block(canvas, title, tagline, tagline_rgb):
    d = ImageDraw.Draw(canvas)
    d.text((168, 690), title, font=font(146, "Bold"), fill=(255, 255, 255))
    d.text((174, 884), tagline, font=font(50, "Medium"), fill=tagline_rgb)


def save(canvas, out):
    canvas.convert("RGB").save(out, quality=90, optimize=True, progressive=True)
    print("cover ->", out)
