# FrameLab

A gallery of cinematic websites, interactive 3D scenes, and motion graphics experiences.

## Stack

FrameLab uses Next.js with the App Router. The root route is the gallery home, and each experience lives at `/experiences/<slug>`. Vite is not used because Next.js provides the routing and deployment structure this project is planned around.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a browser. Use `npm run build` to create a production build, `npm start` to serve it, and `npm run typecheck` to check TypeScript.

## Project structure

- `app/` — App Router layout, gallery home, and experience routes
- `components/` — shared gallery, experience, and Three.js components
- `data/experiences.ts` — typed experience registry
- `experiences/` — individual experience implementations
- `public/` — images, models, textures, and videos
- `stitch_framelab_cinematic_portfolio/` — source designs and references
