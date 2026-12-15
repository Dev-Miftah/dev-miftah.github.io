# dev-miftah.github.io

Personal portfolio for Miftah Uddin Rahi — Lead Flutter Developer.
Single page, React + Vite + TypeScript, with a three.js hero.

Live: <https://dev-miftah.github.io/>

## Why not Flutter

The previous version of this site *was* Flutter Web, and it cost the two things a
portfolio needs most. CanvasKit adds ~1.5 MB to the download, and because Flutter
paints to a `<canvas>`, crawlers and link previews read nothing off the page.
Flutter is the subject of this site, not the tool that builds it.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check, then build to dist/
npm run preview   # serve the built output
```

## Deploying

Pushing to `main` builds and publishes through
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

One-time setup: **repo Settings → Pages → Source → "GitHub Actions"**.

The source lives in this repo. Do not commit build output to the repo root — that
is how the original source got lost.

## Structure

```
public/work/<slug>/   cover.webp, shot-N.webp, icon.webp   — project artwork
scripts/              image generators (see below)
src/
  app/                theme.css (design tokens), global.css (layered base + components)
  data/               all page content: profile, projects, skills, experience
  lib/                device tier detection
  hooks/              reveal-on-scroll, media query, scroll lock
  three/              hero canvas, particle shell, grid floor, GLSL
  ui/                 Reveal, TiltCard, Magnetic, SectionHeading, Pill
  sections/           one file per page section
```

Content is data, not markup. To change a project, a job or a skill group, edit the
matching file in `src/data/` — nothing in `src/sections/` hardcodes copy.

### A note on `src/app/global.css`

Everything in it sits inside `@layer base` or `@layer components`. Unlayered CSS
outranks every Tailwind utility, so a bare `* { margin: 0 }` at the top level
silently kills every `mt-*` / `mb-*` on the page. Keep new rules inside a layer.

## Performance

| | |
|---|---|
| initial JS | ~85 KB gzipped |
| three.js | separate chunk, ~245 KB gz, fetched only after `load` + idle |
| reduced motion / no WebGL | canvas never mounts, three.js never downloads |
| project artwork | WebP, lazy, ~3.2 MB across 15 projects |

`build.modulePreload` is off on purpose: Vite otherwise puts a `modulepreload`
link for the three.js chunk in `index.html`, so every visitor downloads it even
when the canvas never mounts.

The hero scene has three tiers, decided once in [`src/lib/device.ts`](src/lib/device.ts):

| tier | when | what runs |
|---|---|---|
| `full` | ≥ 1024px, >4 cores, no reduced-motion | 14k particles, grid floor, dpr ≤ 2 |
| `light` | narrow screen, ≤ 4 cores or ≤ 4 GB RAM | 4.5k particles, no floor, dpr ≤ 1.5 |
| `off` | `prefers-reduced-motion`, or no WebGL | static gradient only |

The canvas also stops rendering when the hero scrolls out of view or the tab is
backgrounded.

## Regenerating artwork

The source images live outside this repo. The scripts record where each one came
from and how it was sized; they need `pillow` and fetch Inter on first run.

Anexa Soft ships cover art with every project; EcoLogistik and GLOBIZ do not, so
their covers are composed here from store screenshots in the same visual
language. `scripts/_cover.py` holds the shared layout helpers.

The `--extra` folder holds artwork that is not in the Anexa Soft checkout, as
`eco/`, `globiz/` and `ocr/` subfolders.

```bash
# EcoLogistik cover, composed from Play Store screenshots
python3 scripts/make_eco_cover.py --src /path/to/extra/eco

# GLOBIZ cover, composed from its Play Store marketing graphics
python3 scripts/make_globiz_cover.py --src /path/to/extra/globiz

# All project artwork → public/work/**
python3 scripts/build_assets.py --anexa ../../agency/anexa-soft --extra /path/to/extra

# Link-preview card → public/og.png
python3 scripts/make_og.py
```
