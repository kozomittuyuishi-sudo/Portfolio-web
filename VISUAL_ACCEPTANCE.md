# VISUAL_ACCEPTANCE.md

## Intended Visual Result
A luxury architectural engineering gallery ("Obsidian Bordeaux"):
- Obsidian Black (`#090A0E`) dominant canvas with Midnight Navy (`#142238`) depth and Graphite (`#17191F`) exhibition plinths.
- Prominent 3D Bordeaux Metal 058 A kinetic monolith in the Hero with controlled 3-point museum spotlighting and Pewter/Crimson gimbal rings.
- Exhibition-style 2-column project gallery with featured lead exhibit, interactive architecture inspection drawers, and Bordeaux Metal CTAs.
- Zero mobile topbar clipping and zero horizontal page overflow.

## Screenshot Paths
- **Before (Baseline):**
  - Hero: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_15.png`
  - About: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_17.png`
  - Work: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_20.png`
  - Experience: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_25.png`
  - Skills: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_30.png`
  - Contact: `C:\Users\Bhuvan\.gemini\antigravity\brain\1d49eee8-1b34-4bd8-b0ef-51a2ad3c6ad9\browser_sandbox\screenshots\step_33.png`
- **After (Transformed — Verified at `http://localhost:5174/`):**
  - Hero (WebGL 3D Bordeaux Metal 058 A): `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_75_shot_1.png`
  - About (Desktop): `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_15_shot_1.png`
  - Work (Expanded Architecture): `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_66_shot_1.png`
  - Experience: `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_21_shot_1.png`
  - Skills (TechExhibition): `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_21_shot_2.png`
  - Contact: `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_21_shot_5.png`
  - Mobile About (`390x844`, 1-col fixed): `C:\Users\Bhuvan\.gemini\antigravity\brain\d43a17b4-50d7-4039-b0d0-3f221f32af3e\browser_sandbox\screenshots\step_78_shot_1.png`

## Visual Acceptance Criteria
- [x] Hero 3D Bordeaux Metal 058 A sculpture renders visibly (`canvasCount: 1`, all 4 2K PBR maps HTTP 200).
- [x] Mobile (`390x844`) `.topbar` and `.about-stats` fit cleanly within viewport with zero horizontal clipping.
- [x] Project Exhibition grid renders 8 exhibits, featured lead exhibit, and interactive architecture drawer.
- [x] Tech Exhibition tabs filter specimen pedestals cleanly.
- [x] Bottom `ScrollProgress` bar and `PortfolioTicker` render without obscuring footer links.
