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

## Ethereal Nocturne remaster

The current remaster branch introduces a five-family colour system (Nocturnal Pearl, Velvet Nocturne, Astral Lavender, Abyssal Jade and Smoked Mocha), a per-letter expressive hero wordmark, a pointer- and keyboard-accessible drag-to-reveal hero action control, a persistent four-destination bottom navigation, and a page-end contact ticker.

The hero background is CSS colour atmosphere and texture only; no wallpaper or background video is used in the remastered home page. The former `HeroVideoBackground` component and media files remain in the repository but are not mounted by the remastered hero.

The name wordmark uses individually styled glyphs with Mazius Display, Jim Nightshade, Sansita Swashed, Felipa, Carattere, Ruthie and Allison. Mazius Display Regular and Extra Italic WOFF2 files are self-hosted in `public/fonts/`; the original SIL Open Font License is included alongside them.
