# AGENT_HANDOVER.md — Bhuvan Kiran Interactive 3D Engineering Experience

## Architecture Decision
Completely replaced the conventional vertical-scroll portfolio UI with a **full-viewport interactive 3D world** (`100vw × 100svh` WebGL canvas + minimal spatial HUD + dedicated `/project/:slug` 3D Case Study views) built with **Three.js**, **custom GLSL shaders**, **GSAP camera choreography**, **Framer Motion**, and **React Router v6**.

## Shared Hologram
One `buildIdentityCore` instance (`src/world/chambers/IdentityCore.ts`) is created once in `WorldCanvas.tsx` and staged per chamber via `HOLO_STAGES` (position, depth, scale, opacity, glow). GSAP tweens it between chambers. Its internal animation clock never resets. Portrait layouts use `resolveHoloStage` overrides. `ArrivalHologram.ts` and `IdentityGlobe.ts` are no longer imported.

## Spatial Chambers (`src/world/WorldCanvas.tsx` & `src/world/WorldHUD.tsx`)
1. `01 · ARRIVAL (z = 0)`: Bordeaux Metal 058 A twisted monolith with Sketch-to-Material wireframe-to-PBR reveal, Pewter/Crimson gimbal rings, drag-to-orbit, and custom GLSL architectural grid floor.
2. `02 · IDENTITY (z = -18)`: **Identity Core** (`src/world/chambers/IdentityCore.ts`) — original procedural volumetric hologram (GLSL particle shells, morphing filament lattice with energy pulses, radial spokes, cellular translucent shells, dashed orbital arcs, instanced data fragments, pulsing core) with the Blue → Red → Blue cycle. Standalone prototype: `/identity-core-prototype.html` (dev server only, includes bloom + colour-lock toggles). Legacy `IdentityGlobe.ts` is no longer imported.
3. `03 · LABORATORY (z = -36)`: 5 raycasted 3D icosahedron discipline nodes orbiting a Bordeaux core (`Programming`, `Frontend`, `Backend & data`, `AI & LLM`, `Tools`).
4. `04 · EXPERIMENTS (z = -56)`: 8 individually sculpted 3D project artifacts backed by a custom GLSL distortion portal shader, category filter, architecture drawer, and CaseStudy routing.
5. `05 · JOURNEY (z = -76)`: 3D architectural milestone beacons (`Ricoz Innovation`, `AICTE AI Chatbot Internship`, `Samsung Solve for Tomorrow`).
6. `06 · CONNECTION (z = -96)`: Bordeaux Metal 058 A portal ring with email, copy-to-clipboard, and GitHub links.
