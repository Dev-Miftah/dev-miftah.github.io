#!/usr/bin/env python3
"""Builds the GLOBIZ cover from its Play Store listing art.

Unlike EcoLogistik, GLOBIZ ships designed marketing graphics rather than plain
screenshots — the phones in them are already rotated into a composition — so
there is no clean inner screen to cut out. They are fanned here as rounded
cards instead of being re-mocked into device frames.

    python3 scripts/make_globiz_cover.py --src /path/to/globiz-assets

`--src` must hold `icon.png` and `raw/shot-0..4.png`.
"""
import argparse
import os

from _cover import background, card, chips, drop, font, icon, rotated, save, title_block


def build_cover(src, out):
    canvas = background((34, 150, 78), (14, 86, 46), (5, 28, 16), streak=(240, 140, 50))

    left = rotated(card(f"{src}/raw/shot-1.png", 1010), 6)
    right = rotated(card(f"{src}/raw/shot-3.png", 1010), -6)
    centre = card(f"{src}/raw/shot-2.png", 1190)

    drop(canvas, left, (1250, 300), blur=60, alpha=115)
    drop(canvas, right, (1900, 300), blur=60, alpha=115)
    drop(canvas, centre, (1590, 172), blur=78, alpha=150, offset=(8, 42))

    icon(canvas, f"{src}/icon.png", (168, 392))
    title_block(canvas, "GLOBIZ", "Marketplace app to buy and sell anything", (206, 235, 214))
    chips(canvas, ["Flutter", "GetX", "Firebase", "Google Maps"], 170, 1012, font(34, "SemiBold"))

    save(canvas, out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="folder with icon.png and raw/shot-0..4.png")
    args = ap.parse_args()

    build_cover(args.src, os.path.join(args.src, "cover.jpg"))
