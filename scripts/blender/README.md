# Blender ribbon artwork generation

Blender is installed at `D:\blender.exe` and was used to generate the hero light-trail artwork.

## How to regenerate

```bash
"D:\blender.exe" --background --python scripts/blender/generate_ribbons.py
```

Or, if `blender` is on PATH:

```bash
blender --background --python scripts/blender/generate_ribbons.py
```

## What it does

`scripts/blender/generate_ribbons.py` uses Blender's Python API (`bpy`) to procedurally construct an authentic layered
3D composition of translucent flowing ribbons matching the approved portfolio palette:

- Near-black `#0E0F13` canvas; central area kept dark and uncluttered.
- Broad translucent flowing curves entering from the left/right edges and lower corners.
- Restrained plum `#49303F`, deep violet `#45415C`, deep teal `#294442` and soft lavender `#B7B0BB` illumination.
- No bright cyan, neon pink, saturated blue or bright green; no thick squiggles.

It renders a single still frame to `public/images/hero-ribbons.png` (1920×1080, Cycles, denoised).

## Output

`public/images/hero-ribbons.png` is rendered as a full-bleed hero background layer via `mix-blend-mode: screen` so its
black canvas blends into the near-black website (`src/remaster-overrides.css`, `.hero-atmosphere`).

## Notes

- The script clears the Blender scene before building, so it is safe to re-run.
- Adjust `RIBBON_SPECS` control points in the script to reshape ribbon flow/composition.
- Adjust `RENDER_OUTPUT` / resolution at the top of the script as needed.
