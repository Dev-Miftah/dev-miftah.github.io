#!/usr/bin/env python3
"""Rebuilds public/work/** from the original full-size artwork.

Sources live outside this repo, so this script is the record of where each
image came from and how it was sized. Run it again whenever a source changes:

    python3 scripts/build_assets.py --anexa ../../agency/anexa-soft --extra /path/to/extra

`--extra` is a folder holding the artwork that does not come from the Anexa Soft
site, one subfolder per project:

    extra/eco/      cover.jpg, icon.png, screens/shot-0..7.png   (make_eco_cover.py)
    extra/globiz/   cover.jpg, icon.png, raw/shot-0..4.png       (make_globiz_cover.py)
    extra/ocr/      icon.png, raw/{hero,home,crop,...}.png       (github.com/Dev-Miftah/ocr-scanner)
"""
import argparse
import os
import shutil

from PIL import Image

COVER_W = 1600        # 5:3 hero/card art
SHOT_W = 620          # tall phone screenshots
WIDE_W = 1400         # landscape web/dashboard screens

# slug -> (cover source, [gallery sources], kind)
ANEXA = {
    "home-cams": ("home-cams/grid.jpg", [
        "home-cams/welcome.jpg", "home-cams/add-camera.jpg", "home-cams/full-view.jpg",
        "home-cams/night-filter.jpg", "home-cams/motion-zones.jpg", "home-cams/settings.jpg",
    ], "wide"),
    "pro-live": ("pro-live/cover.jpg", [f"pro-live/screen-{i}.jpg" for i in range(1, 9)], "phone"),
    "streamdoing": ("streamdoing/cover.jpg", [f"streamdoing/screen-{i}.jpg" for i in range(1, 6)], "phone"),
    "reallive-admin": ("reallive-admin-panel/cover.jpg",
                       [f"reallive-admin-panel/screen-{i}.jpg" for i in range(1, 4)], "wide"),
    "revexa": ("revexa-sales-dashboard/cover.jpg",
               [f"revexa-sales-dashboard/screen-{i}.jpg" for i in (1, 2)], "wide"),
    "healio": ("healio-health-dashboard/cover.jpg",
               [f"healio-health-dashboard/screen-{i}.jpg" for i in (1, 2)], "wide"),
    "sanchay": ("sanchay-wallet-app-ui/screen-1.jpg", ["sanchay-wallet-app-ui/screen-2.jpg"], "wide"),
    "kenakata": ("kenakata-ecommerce/screen-1.jpg", ["kenakata-ecommerce/screen-2.jpg"], "wide"),
    "pathshala": ("pathshala-learning-platform/screen-1.jpg",
                  ["pathshala-learning-platform/screen-2.jpg"], "wide"),
    "karmi": ("karmi-hr-payroll/screen-1.jpg", ["karmi-hr-payroll/screen-2.jpg"], "wide"),
    "bikri": ("bikri-pos-inventory/screen-1.jpg", ["bikri-pos-inventory/screen-2.jpg"], "wide"),
    "daktardesk": ("daktardesk-clinic-management/screen-1.jpg",
                   ["daktardesk-clinic-management/screen-2.jpg"], "wide"),
}

# Shots the Anexa Soft checkout does not carry. Home Cams 2.0 added Windows,
# Android and iPhone builds, and those screenshots live in the app's own repo:
# github.com/Dev-Miftah/home-cams/tree/main/docs/images
APPEND = {
    "home-cams": ("homecams", [
        ("windows-grid.jpg", "wide"),
        ("android-list.jpg", "phone"),
        ("iphone-settings.jpg", "phone"),
    ]),
}

ANEXA_ICONS = {"pro-live": "pro-live/icon.png", "streamdoing": "streamdoing/icon.png",
               "home-cams": "home-cams/icon.png"}

# slug -> (subfolder, cover, [gallery], kind). Galleries keep the order the case
# study tells its story in, which is not the order the files were downloaded in.
EXTRA = {
    "ecologistik": ("eco", "cover.jpg", [f"screens/shot-{i}.png" for i in range(8)], "phone"),
    "globiz": ("globiz", "cover.jpg", [f"raw/shot-{i}.png" for i in range(5)], "phone"),
    "ocr-scanner": ("ocr", "raw/hero.png", [
        "raw/home.png", "raw/crop.png", "raw/text-bangla.png", "raw/word-boxes.png",
        "raw/languages.png", "raw/search-results.png", "raw/dark-home.png", "raw/bangla-ui.png",
    ], "phone"),
}


def emit(src, dst, width, quality=80):
    im = Image.open(src).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=quality, method=6)
    return os.path.getsize(dst)


def emit_icon(src, dst, size=192):
    im = Image.open(src).convert("RGBA").resize((size, size), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=90, method=6)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--anexa", required=True, help="anexa-soft checkout root")
    ap.add_argument("--extra", required=True, help="folder of eco/, globiz/ and ocr/ artwork")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "public", "work"))
    a = ap.parse_args()

    base = os.path.join(a.anexa, "public", "images", "projects")
    out = os.path.abspath(a.out)
    if os.path.isdir(out):
        shutil.rmtree(out)

    total = 0

    for slug, (cover, shots, kind) in ANEXA.items():
        total += emit(os.path.join(base, cover), f"{out}/{slug}/cover.webp", COVER_W)
        w = SHOT_W if kind == "phone" else WIDE_W
        for i, s in enumerate(shots, 1):
            total += emit(os.path.join(base, s), f"{out}/{slug}/shot-{i}.webp", w)

        folder, extra_shots = APPEND.get(slug, (None, []))
        for i, (f, k) in enumerate(extra_shots, len(shots) + 1):
            src = os.path.join(a.extra, folder, f)
            total += emit(src, f"{out}/{slug}/shot-{i}.webp", SHOT_W if k == "phone" else WIDE_W)

        if slug in ANEXA_ICONS:
            emit_icon(os.path.join(base, ANEXA_ICONS[slug]), f"{out}/{slug}/icon.webp")
        print(f"  {slug}: 1 cover + {len(shots) + len(extra_shots)} shots")

    for slug, (folder, cover, shots, kind) in EXTRA.items():
        src = os.path.join(a.extra, folder)
        total += emit(os.path.join(src, cover), f"{out}/{slug}/cover.webp", COVER_W)
        w = SHOT_W if kind == "phone" else WIDE_W
        for i, s in enumerate(shots, 1):
            total += emit(os.path.join(src, s), f"{out}/{slug}/shot-{i}.webp", w)
        emit_icon(os.path.join(src, "icon.png"), f"{out}/{slug}/icon.webp")
        print(f"  {slug}: 1 cover + {len(shots)} shots")

    print(f"total {total / 1024 / 1024:.2f} MB in {out}")


if __name__ == "__main__":
    main()
