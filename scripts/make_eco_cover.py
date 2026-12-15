"""Builds the EcoLogistik cover in the same visual language as the Anexa Soft covers.

The eight screenshots come from the Play Store listing
(play.google.com/store/apps/details?id=com.eifelflow.ecologistik). Those are
served already wrapped in a marketing phone frame, so `extract_screens` cuts the
inner screen back out before they are re-mocked here.

    python3 scripts/make_eco_cover.py --src /path/to/eco-assets

`--src` must hold `icon.png` and `raw/shot-0..7.png` as downloaded from the
listing. Output: <src>/cover.jpg and <src>/screens/, which build_assets.py reads.
"""
import argparse, math, os

from _font import inter
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = inter()
W, H = 2560, 1536

# The navy the Play listing draws its phone frame in, and its thickness in px
FRAME_RGB = (17, 54, 122)
FRAME_PX = 21


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def background():
    """Radial brand gradient, rendered small and upscaled so it stays smooth."""
    sw, sh = 320, 192
    inner, mid, outer = (36, 170, 92), (12, 92, 55), (5, 31, 22)
    g = Image.new("RGB", (sw, sh))
    px = g.load()
    cx, cy = sw * 0.26, sh * 0.52
    maxd = math.hypot(sw, sh) * 0.86
    for y in range(sh):
        for x in range(sw):
            t = min(1.0, math.hypot(x - cx, y - cy) / maxd)
            px[x, y] = lerp(inner, mid, t / 0.45) if t < 0.45 else lerp(mid, outer, (t - 0.45) / 0.55)
    g = g.resize((W, H), Image.LANCZOS)

    # Faint diagonal light streak across the upper right, like the Pro Live cover.
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).polygon([(1500, -200), (2800, 500), (2560, 1700), (1200, 900)], fill=26)
    g = Image.composite(Image.new("RGB", (W, H), (120, 230, 170)), g, glow.filter(ImageFilter.GaussianBlur(220)))
    return g


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius, fill=255)
    return m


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
    # Hairline highlight so the bezel reads as glass, not a flat black box.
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


def chips(canvas, items, x, y, fnt, gap=26):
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


def build_cover(ECO, out):
    canvas = background().convert("RGBA")

    # Phones: centre one forward and upright, the outer two tilted and behind it.
    left = rotated(phone(f"{ECO}/screens/shot-4.png", 1010), 6)
    right = rotated(phone(f"{ECO}/screens/shot-3.png", 1010), -6)
    centre = phone(f"{ECO}/screens/shot-1.png", 1190)

    drop(canvas, left, (1230, 300), blur=60, alpha=115)
    drop(canvas, right, (1902, 300), blur=60, alpha=115)
    drop(canvas, centre, (1572, 172), blur=78, alpha=150, offset=(8, 42))

    icon = Image.open(f"{ECO}/icon.png").convert("RGBA").resize((232, 232), Image.LANCZOS)
    icon.putalpha(rounded_mask(icon.size, 54))
    drop(canvas, icon, (168, 392), blur=36, alpha=155, offset=(0, 24))

    d = ImageDraw.Draw(canvas)
    d.text((168, 690), "EcoLogistik", font=font(146, "Bold"), fill=(255, 255, 255))
    d.text((174, 884), "Shared transport & live delivery tracking",
           font=font(50, "Medium"), fill=(203, 234, 215))
    chips(canvas, ["Flutter", "iOS & Android", "Google Maps", "Firebase"], 170, 1012, font(34, "SemiBold"), gap=22)

    canvas.convert("RGB").save(out, quality=90, optimize=True, progressive=True)
    print("cover ->", out)


def extract_screens(src):
    """Crops the inner screen out of each store screenshot's drawn phone frame."""
    import numpy as np

    out = os.path.join(src, "screens")
    os.makedirs(out, exist_ok=True)
    frame = np.array(FRAME_RGB)

    for i in range(8):
        path = os.path.join(src, "raw", f"shot-{i}.png")
        im = Image.open(path).convert("RGB")
        mask = np.abs(np.array(im).astype(int) - frame).sum(2) < 30
        ys, xs = np.nonzero(mask)
        box = (xs.min() + FRAME_PX, ys.min() + FRAME_PX, xs.max() - FRAME_PX + 1, ys.max() - FRAME_PX + 1)
        im.crop(box).save(os.path.join(out, f"shot-{i}.png"))

    print(f"screens -> {out}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="folder with icon.png and raw/shot-0..7.png")
    args = ap.parse_args()

    extract_screens(args.src)
    build_cover(args.src, os.path.join(args.src, "cover.jpg"))
