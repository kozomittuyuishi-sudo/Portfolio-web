# Metal 058 A — Dark Bordeaux Metallic

Recoloured variant of the **ambientCG Metal 058 A** PBR material.
Original source: https://ambientcg.com/view?id=Metal058A (CC0)

---

## Palette

| Role              | Hex      | Use in gradient map |
|-------------------|----------|---------------------|
| Dark Bordeaux     | `#351018` | shadow / 0 %        |
| Signature Bordeaux| `#521522` | mid-tone / 50 %     |
| Highlight Bordeaux| `#702033` | highlight / 100 %   |

---

## Files in this directory

| File | Role | Colour space |
|------|------|--------------|
| `bordeaux-color-2k.jpg` | **Base Color** — recoloured | sRGB |
| `metal-058-normal-gl-2k.jpg` | **Normal map** (OpenGL / Y-up) — original, unchanged | Linear |
| `metal-058-roughness-2k.jpg` | **Roughness map** — original, unchanged | Linear |
| `metal-058-metalness-2k.jpg` | **Metalness map** — original, unchanged | Linear |
| `metal-058-displacement-2k.jpg` | **Displacement / Height** — original, unchanged | Linear |
| `metal-058-original-color-2k.jpg` | Original Base Color (reference copy) | sRGB |
| `preview.html` | Interactive Three.js preview (open in browser) | — |
| `previews/` | Static preview composites | — |

All maps are 2048 × 2048 JPEG derivatives of the original 8192 × 8192 masters.
The 8K masters are kept at:
`D:\New folder\material-work\metal058a-8k\`  (read-only originals)
`D:\New folder\material-work\bordeaux\Metal058A_Color_Bordeaux_8K.jpg` (8K recoloured master)

---

## Recolouring method

1. **Source**: `Metal058A_8K-JPG_Color.jpg` (8192 × 8192, sRGB JPEG).
2. **Luminance extraction**: per-pixel luma = 0.2126 R + 0.7152 G + 0.0722 B, computed
   on the raw uint8 values (pre-linearisation) to match the perceived brightness of the
   original brushed-copper surface.
3. **Percentile normalisation**: the luma range is stretched from the 1.5th–98.5th
   percentile so the full tonal contrast of the brushed-metal scratches and smears
   survives the remap (source luma was compressed into 198–226/255, a very narrow band).
4. **Gradient mapping** (three-stop, linear-light interpolation):
   - `t = 0.00` → `#351018` (dark shadow)
   - `t = 0.50` → `#521522` (mid-tone)
   - `t = 1.00` → `#702033` (highlight)
   Each stop is converted sRGB→linear, interpolated in linear space, then
   converted back linear→sRGB before writing, so colour transitions remain
   physically plausible and avoid banding.
5. **Output**: 8K master JPEG (q=95, 4:4:4), then Lanczos-downscaled to 2K for web.

No artificial lighting, AO bakes, or colour overlays were added.
Roughness, Normal, Metalness, and Displacement maps are bit-identical copies of the originals.

---

## Three.js usage

```js
import * as THREE from 'three';

const loader = new THREE.TextureLoader();
const base = '/assets/materials/bordeaux/metal-058-a/';

function tex(file, colorSpace) {
  const t = loader.load(base + file);
  if (colorSpace) t.colorSpace = colorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const material = new THREE.MeshStandardMaterial({
  map:          tex('bordeaux-color-2k.jpg',        THREE.SRGBColorSpace),
  normalMap:    tex('metal-058-normal-gl-2k.jpg'),  // linear — no colorSpace
  normalMapType: THREE.TangentSpaceNormalMap,
  roughnessMap: tex('metal-058-roughness-2k.jpg'),  // linear
  metalnessMap: tex('metal-058-metalness-2k.jpg'),  // linear
  roughness:    1.0,   // map drives the value; keep at 1.0
  metalness:    1.0,   // map drives the value; keep at 1.0
});
```

> **Note**: The base colour map must be loaded with `THREE.SRGBColorSpace`.
> All other maps (normal, roughness, metalness) must be loaded without a
> `colorSpace` assignment so Three.js treats them as linear data.

For `MeshPhysicalMaterial` the same map assignments apply; additionally you may
set `clearcoat`, `iridescence`, or `anisotropy` for extra metallic character.

---

## Colour-space summary

| Map | File colour space | Three.js colorSpace |
|-----|-------------------|---------------------|
| Base Color (Bordeaux) | sRGB | `THREE.SRGBColorSpace` |
| Normal GL | Linear | *(omit / default)* |
| Roughness | Linear | *(omit / default)* |
| Metalness | Linear | *(omit / default)* |
| Displacement | Linear | *(omit / default)* |

---

## Previews

| File | Description |
|------|-------------|
| `previews/preview-original.jpg` | Original Metal 058 A, 2×2 tile at 1024 px/tile |
| `previews/preview-bordeaux.jpg` | Bordeaux variant, 2×2 tile at 1024 px/tile |
| `previews/comparison-closeup.jpg` | 4-panel close-up: original color / bordeaux color / normal / roughness |
| `preview.html` | Live Three.js scene (torus-knot, orbit controls, light toggles) |

The Three.js preview requires a browser with WebGL 2 and network access to
`cdn.jsdelivr.net` for Three.js r165. It is a static HTML file — no build
step or server needed; open it directly via `file://` or the Vite dev server.

---

## Limitations

- The original Color map has a very compressed tonal range (luma 198–226/255),
  meaning the scratched surface detail is subtle. Percentile stretching
  maximises contrast recovery, but some micro-detail remains soft.
- The 2K derivatives introduce mild JPEG compression artefacts vs. the 8K masters.
  For production use the 8K Bordeaux master is at
  `D:\New folder\material-work\bordeaux\Metal058A_Color_Bordeaux_8K.jpg`.
- The Three.js preview uses a CDN import; it will not render offline without
  a local Three.js copy.

---

*Generated by Kiro — material workspace: `D:\New folder\material-work\`*
*Original archive: `C:\Users\Bhuvan\Downloads\Metal058A_8K-JPG.zip` (untouched)*
