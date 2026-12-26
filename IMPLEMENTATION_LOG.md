# IMPLEMENTATION_LOG.md

## Phase 0 — Audit
- **Findings:** `src/components/Threejs/*`, `GalleryCanvas.tsx`, `BordeauxMaterial.tsx`, and `ScrollProgress.tsx` existed in the repo but were never imported in `src/App.tsx`. Furthermore, those stub files contained TypeScript and React Three Fiber syntax errors (`useTexture` imported from `@react-three/fiber` instead of `@react-three/drei`, capitalized `<Mesh>`/`<Group>`, missing `THREE` imports).
- **Live Site Audit (`http://localhost:5174/`):** Captured baseline screenshots; identified mobile `.topbar` left-edge clipping (`390x844`) and scroll-spy reverting `#experience` to `02 ABOUT`.

## Phase 1 & 2 — Obsidian Bordeaux Design System & Hero 3D Sculpture
- **Files Created:** `src/styles/obsidian-bordeaux.css`, `src/components/Threejs/HeroGalleryCanvas.tsx`.
- **Files Modified:** `src/main.tsx`, `src/App.tsx`.
- **Files Removed (broken unused stubs):** `BordeauxMaterial.tsx`, `GalleryCanvas.tsx`, `MaterialSurface.tsx`, `ScrollReveal.tsx`, and old `src/components/Threejs/*` stubs.
- **Technical Decisions:** Loaded `/assets/materials/bordeaux/metal-058-a/bordeaux-color-2k.jpg` with `THREE.SRGBColorSpace` and linear normal/roughness/metalness maps with `roughness={1.0}` and `metalness={1.0}` per `public/assets/materials/bordeaux/metal-058-a/README.md`. Added WebGL capability check and `useReducedMotion()` fallback.

## Phase 3 & 4 — Project Exhibition, Tech Pedestals, Remaining Sections
- **Files Created:** `src/components/ProjectExhibition.tsx`, `src/components/TechExhibition.tsx`.
- **Files Modified:** `src/App.tsx`, `src/styles/obsidian-bordeaux.css`.
- **Validation:** `npx.cmd tsc --noEmit` and `npm.cmd run build` passed with 0 TypeScript errors.
- **Critical Runtime Fix:** Live browser verification caught `Uncaught TypeError: Cannot read properties of undefined (reading 'S')` caused by `@react-three/fiber@^9.8.2` (React 19) running on React 18.3.1. Rewrote `HeroGalleryCanvas.tsx` using direct `three@0.165.0` + `RoomEnvironment` (`PMREMGenerator`) for React 18 compatibility and self-contained metallic reflections without external HDRI CDN fetches.
