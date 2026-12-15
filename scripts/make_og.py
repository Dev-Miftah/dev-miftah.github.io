#!/usr/bin/env python3
"""Builds public/og.png — the 1200x630 card used by link previews."""
import math, os
from _font import inter
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
FONT = inter()
W, H = 1200, 630

INK = (4, 5, 10)
AMBER = (255, 199, 44)
PAPER = (233, 237, 245)
MUTED = (148, 159, 181)


def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def main():
    img = Image.new("RGB", (W, H), INK)

    # Amber bloom behind the portrait, matching the hero's radial wash
    glow = Image.new("RGB", (W, H), INK)
    ImageDraw.Draw(glow).ellipse([760, 120, 1240, 600], fill=(86, 62, 8))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(120)), 0.9)

    d = ImageDraw.Draw(img)

    # Faint field of dots, standing in for the particle shell
    rng = 1
    for i in range(170):
        rng = (rng * 1103515245 + 12345) % (1 << 31)
        x = 620 + (rng % 560)
        rng = (rng * 1103515245 + 12345) % (1 << 31)
        y = 40 + (rng % 560)
        if math.hypot(x - 940, y - 330) > 290:
            continue
        rng = (rng * 1103515245 + 12345) % (1 << 31)
        r = 1 + rng % 2
        tone = AMBER if rng % 3 else (61, 220, 255)
        d.ellipse([x - r, y - r, x + r, y + r], fill=tone)

    d.line([(0, 0), (W, 0)], fill=AMBER, width=8)

    d.text((78, 92), "LEAD FLUTTER DEVELOPER", font=font(23, "SemiBold"), fill=AMBER)
    d.text((76, 148), "Miftah", font=font(104, "Bold"), fill=PAPER)
    d.text((76, 256), "Uddin Rahi", font=font(104, "Bold"), fill=AMBER)
    d.text((78, 392), "Live streaming, real-time video and", font=font(30, "Medium"), fill=MUTED)
    d.text((78, 434), "cross-platform apps that actually ship.", font=font(30, "Medium"), fill=MUTED)

    facts = [("4+", "yrs"), ("20+", "apps shipped"), ("100%", "JSS on Upwork")]
    x = 78
    for value, label in facts:
        d.line([(x, 520), (x, 568)], fill=AMBER, width=3)
        d.text((x + 16, 514), value, font=font(34, "Bold"), fill=PAPER)
        d.text((x + 17, 552), label, font=font(19, "Medium"), fill=MUTED)
        x += int(d.textlength(label, font=font(19, "Medium"))) + 76

    photo = Image.open(os.path.join(ROOT, "public", "me.webp")).convert("RGBA").resize((330, 330), Image.LANCZOS)
    img.paste(photo, (790, 158), photo)

    # Ring around the portrait, drawn supersampled so the curve stays smooth
    ring = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([1540, 288, 2300, 1048], outline=AMBER + (110,), width=4)
    img.paste(Image.alpha_composite(img.convert("RGBA"), ring.resize((W, H), Image.LANCZOS)).convert("RGB"), (0, 0))

    out = os.path.join(ROOT, "public", "og.png")
    img.save(out, optimize=True)
    print("og ->", out, round(os.path.getsize(out) / 1024), "KB")


if __name__ == "__main__":
    main()
