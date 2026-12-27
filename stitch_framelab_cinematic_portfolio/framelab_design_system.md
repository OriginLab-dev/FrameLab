---
name: "FrameLab"
description: "Cinematic dark-petrol creative archive with restrained copper and teal light accents, glass-like project frames, and precision motion."
---

## Overview

FrameLab is an experimental digital design studio and personal creative archive showcasing interactive 3D studies, motion graphics, and cinematic web experiences. The aesthetic is atmospheric, quiet, and visually dramatic: an almost-black canvas with a subtle dark petrol tint, generous negative space, fine orbital contour details, and metallic-rimmed glass frames illuminated by restrained copper and teal highlights.

## Colors

The palette is anchored in a deep dark-petrol ground (`#0A1114`) rather than pure `#000000` to prevent text halation while maintaining cinematic depth. Warm copper (`#C97E56`) and cool teal (`#329F9F`) serve as precision light accents—never loud gradients—highlighting active states, orbital hairlines, and interactive focal points.

- **Surface & Ground:** Deep petrol blacks (`#0A1114`, `#141D22`, `#1A2429`) create subtle tonal layering without heavy drop shadows.
- **Copper & Teal Accents:** Used sparingly for active navigation indicators, loading progress glow, connecting hairlines, and hover rim reflections.
- **Typography Contrast:** High-legibility mist-white (`#E9F2F9`) for primary titles and muted slate (`#A3ADB3`) for metadata and descriptions.

```yaml
colors:
  petrol-void: "#070C0E"
  petrol-ground: "#0A1114"
  petrol-surface: "#141D22"
  petrol-elevated: "#1C272D"
  petrol-border: "#293237"
  copper: "#C97E56"
  copper-bright: "#E8986E"
  on-copper: "#1F0A00"
  teal: "#329F9F"
  teal-bright: "#53BBBA"
  on-teal: "#002020"
  primary: "#E8986E"
  on-primary: "#341100"
  secondary: "#53BBBA"
  on-secondary: "#002020"
  surface: "#0A1114"
  on-surface: "#E9F2F9"
  surface-container: "#141D22"
  on-surface-variant: "#A3ADB3"
  outline: "#566066"
  outline-variant: "#293237"
  error: "#FF897D"
  on-error: "#410002"
```

## Typography

A three-role typographic hierarchy pairs **SUSE** for geometric, architectural display and headline titles, **Commissioner** for clean, legible body copy, and **Spline Sans Mono** for tabular project indices, technical categories, and progress percentages.

```yaml
typography:
  display-xl:
    fontFamily: "SUSE"
    fontSize: 64px
    fontWeight: 500
    lineHeight: 70px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "SUSE"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "SUSE"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 54px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "SUSE"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "SUSE"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "SUSE"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "SUSE"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "SUSE"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.25px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 1.5px
  mono-xs:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 1.8px
```

## Layout & Spacing

The gallery and editorial pages use a spacious, asymmetric composition anchored by generous negative space. On desktop, the gallery card stack sits slightly left of center (`~40%` viewport X), leaving room to the right for the active project's connecting hairline and typographic details. On mobile and tablet, the composition stacks cleanly with vertical swipe momentum.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Depth is achieved through subtle tonal shifts between `#0A1114` and `#141D22`, restrained glass-like translucency on navigation pills and project frames, and thin `1px` metallic borders (`#293237` at rest, warming toward `#C97E56` and `#329F9F` on active/hover). Neighboring gallery cards recede via subtle 3D perspective rotation, reduced scale, and lowered opacity rather than heavy drop shadows.

## Shapes

Sharp architectural precision balanced with subtle corner softening. Navigation pills use full pill radii (`9999px`), while floating project frames and interactive cards use restrained `12px`–`16px` radii with crisp hairline borders.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is cinematic, deliberate, and physically grounded—never twitchy or decorative. Transitions use smooth cubic-bezier deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`), animating only `transform`, `opacity`, and subtle border/glow highlights. All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  hover-tilt:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  card-focus:
    duration: 650ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  page-reveal:
    duration: 900ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

Copy is concise, editorial, and grounded—avoiding hype or buzzwords. Project metadata uses uppercase monospace (`01 / 3D STUDY / FRAMELAB`) with tabular numerals (`01 / 04`). Actions are clear and direct (`Open experience`, `Explore the collection`, `Back to gallery`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
