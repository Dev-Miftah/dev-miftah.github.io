#!/usr/bin/env python3
"""Builds the EcoLogistik cover in the same visual language as the Anexa Soft covers.

The eight screenshots come from the Play Store listing
(play.google.com/store/apps/details?id=com.eifelflow.ecologistik). Those are
served already wrapped in a marketing phone frame, so `extract_screens` cuts the
inner screen back out before they are re-mocked here.

    python3 scripts/make_eco_cover.py --src /path/to/eco-assets

`--src` must hold `icon.png` and `raw/shot-0..7.png` as downloaded from the
listing. Output: <src>/cover.jpg and <src>/screens/, which build_assets.py reads.
"""
import argparse
import os

from _cover import background, chips, drop, font, icon, phone, rotated, save, title_block

# The navy the Play listing draws its phone frame in, and its thickness in px
FRAME_RGB = (17, 54, 122)
FRAME_PX = 21


def extract_screens(src):
    """Crops the inner screen out of each store screenshot's drawn phone frame."""
    import numpy as np
    from PIL import Image

    out = os.path.join(src, "screens")
    os.makedirs(out, exist_ok=True)
    frame = np.array(FRAME_RGB)

    for i in range(8):
        im = Image.open(os.path.join(src, "raw", f"shot-{i}.png")).convert("RGB")
        mask = np.abs(np.array(im).astype(int) - frame).sum(2) < 30
        ys, xs = np.nonzero(mask)
        box = (xs.min() + FRAME_PX, ys.min() + FRAME_PX, xs.max() - FRAME_PX + 1, ys.max() - FRAME_PX + 1)
        im.crop(box).save(os.path.join(out, f"shot-{i}.png"))

    print(f"screens -> {out}")


def build_cover(src, out):
    canvas = background((36, 170, 92), (12, 92, 55), (5, 31, 22), streak=(120, 230, 170))

    # Centre phone forward and upright, the outer two tilted and behind it
    left = rotated(phone(f"{src}/screens/shot-4.png", 1010), 6)
    right = rotated(phone(f"{src}/screens/shot-3.png", 1010), -6)
    centre = phone(f"{src}/screens/shot-1.png", 1190)

    drop(canvas, left, (1230, 300), blur=60, alpha=115)
    drop(canvas, right, (1902, 300), blur=60, alpha=115)
    drop(canvas, centre, (1572, 172), blur=78, alpha=150, offset=(8, 42))

    icon(canvas, f"{src}/icon.png", (168, 392))
    title_block(canvas, "EcoLogistik", "Shared transport & live delivery tracking", (203, 234, 215))
    chips(canvas, ["Flutter", "iOS & Android", "Google Maps", "Firebase"], 170, 1012, font(34, "SemiBold"))

    save(canvas, out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="folder with icon.png and raw/shot-0..7.png")
    args = ap.parse_args()

    extract_screens(args.src)
    build_cover(args.src, os.path.join(args.src, "cover.jpg"))
