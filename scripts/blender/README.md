# Blender ribbon artwork generation

## Requirement

Blender is **not installed** on this machine. It was not found on the system `PATH` or in any common install location
(`C:\Program Files\Blender Foundation\Blender`, `C:\Program Files (x86)\Blender Foundation\Blender`, `C:\blender`).

Do **not** install Blender without asking first. Once Blender is available, run the generator:

```bash
blender --background --python scripts/blender/generate_ribbons.py
```

Or, if Blender is not on PATH, invoke its executable directly:

```bash
"C:\Program Files\Blender Foundation\Blender\<version>\blender.exe" --background --python scripts/blender/generate_ribbons.py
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

The generated PNG is intended to replace the current CSS-generated hero background as a full-bleed layer rendered with
`mix-blend-mode: screen` so its black canvas blends into the near-black website.

## Notes

- The script clears the Blender scene before building, so it is safe to re-run.
- Adjust `RIBBON_SPECS` control points in the script to reshape ribbon flow/composition.
- Adjust `RENDER_OUTPUT` / resolution at the top of the script as needed.
