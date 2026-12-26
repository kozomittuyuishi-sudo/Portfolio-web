# AGENT_HANDOVER.md — Bhuvan Kiran Interactive 3D Engineering Experience

## Architecture Decision
Completely replaced the conventional vertical-scroll portfolio UI with a **full-viewport interactive 3D world** (`100vw × 100svh` WebGL canvas + minimal spatial HUD + dedicated `/project/:slug` 3D Case Study views) built with **Three.js**, **custom GLSL shaders**, **GSAP camera choreography**, **Framer Motion**, and **React Router v6**.

## Spatial Chambers (`src/world/WorldCanvas.tsx` & `src/world/WorldHUD.tsx`)
1. `01 · ARRIVAL (z = 0)`: Bordeaux Metal 058 A twisted monolith with Sketch-to-Material wireframe-to-PBR reveal, Pewter/Crimson gimbal rings, drag-to-orbit, and custom GLSL architectural grid floor.
2. `02 · IDENTITY (z = -18)`: Obsidian & Bordeaux glass/metal architectural monolith trio + AI/UI/CODE thesis pillars.
3. `03 · LABORATORY (z = -36)`: 5 raycasted 3D icosahedron discipline nodes orbiting a Bordeaux core (`Programming`, `Frontend`, `Backend & data`, `AI & LLM`, `Tools`).
4. `04 · EXPERIMENTS (z = -56)`: 8 individually sculpted 3D project artifacts backed by a custom GLSL distortion portal shader, category filter, architecture drawer, and CaseStudy routing.
5. `05 · JOURNEY (z = -76)`: 3D architectural milestone beacons (`Ricoz Innovation`, `AICTE AI Chatbot Internship`, `Samsung Solve for Tomorrow`).
6. `06 · CONNECTION (z = -96)`: Bordeaux Metal 058 A portal ring with email, copy-to-clipboard, and GitHub links.
