# NEXT_TASK.md

## Exact Next Task
Complete live browser visual verification of the transformed Obsidian Bordeaux portfolio (`http://localhost:5174/`) on Desktop (`1280x800`) and Mobile (`390x844`), update `VISUAL_ACCEPTANCE.md` with the after-screenshot paths and pass/fail results, and fix any visual or responsive issues found.

## Relevant Files
- `src/styles/obsidian-bordeaux.css`
- `src/components/Threejs/HeroGalleryCanvas.tsx`
- `src/components/ProjectExhibition.tsx`
- `src/components/TechExhibition.tsx`
- `src/App.tsx`

## Validation Steps
1. Inspect browser screenshots for Hero, About, Work, Skills, Experience, Contact, and Mobile.
2. Confirm 0 console errors and 0 failed texture/font requests.
3. Run `npx.cmd tsc --noEmit` and `npm.cmd run build` after any final polish edits.
