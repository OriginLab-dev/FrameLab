# FrameLab maintenance guide

## Purpose

FrameLab is a single gallery for cinematic websites, interactive 3D scenes and motion graphics. Each experience has its own route and visual identity. One repository powers one Vercel project and deployment.

## Planned structure

```text
app/
  layout.tsx                    Shared root layout
  page.tsx                      Gallery homepage
  experiences/
    [slug]/page.tsx             Experience route
components/
  gallery/                      Gallery cards and navigation
  experiences/                  Shared experience components
  three/                        Reusable 3D helpers
data/
  experiences.ts                Gallery registry
experiences/
  <slug>/                       Individual experience implementation
public/
  images/
  models/
  textures/
  videos/
```

This is the proposed structure for the application as it grows. The initial repository contains documentation only.

## Adding an experience

1. Start from the latest `develop` branch and create a task branch such as `feature/space-scene`.
2. Add the experience under `experiences/<slug>/`. Keep its styles and animation logic scoped to that experience.
3. Register its unique slug, title, description, category and preview image in `data/experiences.ts`.
4. Put assets in the appropriate `public/` directory. Record asset sources and usage rights.
5. Connect the experience to `/experiences/<slug>` and provide a link back to the gallery.
6. Test the direct URL, gallery navigation, mobile layout, keyboard navigation and reduced-motion behavior.
7. Open a pull request into `develop` with screenshots and testing notes.

## Branch workflow

- `main` represents the production release. Keep day-to-day work off it.
- `develop` collects completed work for testing.
- `feature/<name>` and `fix/<name>` hold individual changes.
- Review changes through pull requests. Promote tested changes from `develop` to `main` when ready.

## Local development

Once the Next.js application and package scripts are added, install dependencies with `npm install` and start the development server with `npm run dev`. Use the lockfile for reproducible installs with `npm ci`.

Run the configured lint, type-check and production build commands before submitting a pull request. Keep the README updated as scripts change.

## Deployment

Import this repository into one Vercel project when the application is ready. Use `main` for production and preview deployments for other branches. Verify the homepage and direct experience URLs after each release.

## Quality checklist

- Gallery entries have descriptive titles and useful previews.
- Experiences load directly and return to the gallery.
- Animations respect reduced-motion preferences.
- Touch, keyboard and smaller screens remain usable.
- Large 3D assets load only when needed and have a fallback.
- No private credentials or unlicensed assets are committed.
