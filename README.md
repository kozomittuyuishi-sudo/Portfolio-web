# Bhuvan Kiran — Portfolio

A responsive personal portfolio built with React, TypeScript and Vite. The visual direction pairs an obsidian palette, editorial serif display type and restrained metallic accents with reduced-motion-aware reveals and interactive project case studies.

## Start locally

Requirements: Node.js 20 or later.

```sh
npm install
npm run dev
```

Vite prints the local development URL. Production output is generated in `dist/` with `npm run build`; preview it with `npm run preview`.

## Update portfolio content

Project descriptions, status, categories, technology and case-study copy live in `src/data/projects.ts`. Contact details and the experience/skills content live in `src/App.tsx`. Replace project statuses with the current state as work evolves. No demo or repository links are shown for projects because none were supplied.

## Deploy

### GitHub Pages

Push the repository to GitHub, then use a Pages workflow that installs dependencies, runs `npm run build`, and publishes `dist/`. For a repository hosted under a path (rather than a user site), set Vite's `base` option in `vite.config.ts` to `'/repository-name/'`. The client-side case-study routes require a Pages SPA fallback (`404.html` copied from `index.html`) or a host with SPA rewrites.

### Vercel

Import the GitHub repository into Vercel. Framework preset: Vite; build command: `npm run build`; output directory: `dist`. Add a rewrite from `/(.*)` to `/` so direct visits to project case studies resolve through the React router.

## Technologies

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router and Lucide React. Custom CSS provides the responsive art direction; Tailwind is configured for extension.

## Midnight Obsidian visuals

The signature uses the lightweight Italianno script, selected to match the connected, fine-stroke calligraphy in the supplied reference. Its font link is in `index.html`; Ballet or Pinyon Script can be evaluated there as alternatives.

`src/components/HeroVideoBackground.tsx` provides a layered architectural fallback and optional muted video. No suitable video or poster asset was present during this update, so neither is loaded. To add approved media, place `hero-background.mp4` in `public/videos/` and `hero-poster.jpg` in `public/images/`, then set their URLs in `src/data/heroMedia.ts`. The component keeps its fallback when media is missing, fails, is viewed on a touch device, or reduced motion is enabled.
