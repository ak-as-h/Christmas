# Midnight at the North Pole

A scroll-driven, animated Christmas experience built with React 19, Vite, GSAP, Lenis, Three.js (`@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`), Zustand, CSS Modules, and procedural Web Audio. Every visual, 3D model, shader, icon, and sound is generated in code with zero external image, model, or audio assets.

## Setup & Scripts

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — Starts the Vite development server.
- `npm run build` — Runs the production Vite build into `dist/`.
- `npm run preview` — Previews the production build locally.
- `npm run lint` — Runs ESLint (`@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `eslint-config-prettier`).
- `npm run format` — Formats JS, JSX, CSS, and HTML with Prettier.
- `npm run test:e2e` — Runs the Playwright smoke test (`tests/smoke.spec.js`) in both default motion and `prefers-reduced-motion: reduce`.

## Architecture

```text
src/
  main.jsx, App.jsx
  styles/       tokens.css, global.css, typography.css
  content/      copy.js (all user-facing text)
  store/        useStore.js (Zustand global state)
  lib/          gsap.js, lenis.js, audio.js, date.js, storage.js, device.js,
                webgl.js, random.js, useInView.js, useReducedMotion.js
  components/   Preloader/ Header/ Countdown/ SoundToggle/ ChapterRail/ Cursor/
                SnowLayer/ Grain/ MagneticButton/ SplitTextReveal/ ErrorBoundary/
  three/        Scene.jsx, PostEffects.jsx, Globe.jsx, MiniVillage.jsx,
                SnowParticles.jsx, Stars.jsx, Toys.jsx, Aurora.jsx,
                ChristmasTree.jsx, Ornament.jsx, starGeometry.js, shaders/
  fallbacks/    GlobeFallback.jsx, ToysFallback.jsx, AuroraFallback.jsx,
                TreeFallback.jsx, SceneFallback.jsx
  sections/     01-SnowGlobe/ ... 08-Finale/
```

### The Single-Canvas Approach

A single persistent WebGL `<Canvas>` is mounted fixed behind the page in [src/three/Scene.jsx](src/three/Scene.jsx), with `eventSource` bound to the application root and `eventPrefix="client"`. Each 3D chapter mounts a `@react-three/drei` `<View>` inside its section only while `useInView` is active, portalling into `<View.Port />`:

- **Quality tiers** (`src/lib/device.js`): Detects `"high"`, `"medium"`, or `"low"` from `hardwareConcurrency`, `deviceMemory`, pointer type, and viewport width, and steps down dynamically via `<PerformanceMonitor>` and `<AdaptiveDpr>`.
- **Post-processing** (`src/three/PostEffects.jsx`): Applies `Bloom` + `Vignette` on full-viewport 3D Views on `"high"` and `"medium"` tiers and disables them on `"low"` tier and reduced motion.
- **Fallbacks** (`src/lib/webgl.js`, `src/fallbacks/`): Checks WebGL2 support upfront and handles `webglcontextlost` / `ErrorBoundary` failures by swapping every 3D `<View>` for bespoke SVG illustrations.

## How Each Chapter Works

1. **Chapter I — The Snow Globe** (`src/sections/01-SnowGlobe/`): Procedural miniature village (`MiniVillage.jsx`), lathe-turned wood base with brass collar, physical transmission glass (`high`/`medium`) or custom Fresnel rim shader (`low`), and GPU-animated snow particles (`snow.vert`/`frag`). Pointer movement tilts the globe; clicking, dragging, double-tapping, or pressing Enter/Space shakes the snow swirl. Scrolling pins the stage and dives the camera into the globe with a soft snow flash transition.
2. **Chapter II — The Sleeping Village** (`src/sections/02-Village/`): 6-layer 2.5D SVG parallax street with a moon, puffing chimney smoke, flickering windows, sequential bootprints, editorial story lines, and a bright-window zoom handoff.
3. **Chapter III — Twenty-Four Doors** (`src/sections/03-Advent/`): Asymmetric 6×5 mosaic cabinet (4 regular columns on mobile) driven by local date (`src/lib/date.js`). Unlocked doors swing open in 3D CSS to reveal 24 custom SVG motifs (`AdventMotif.jsx`); future doors rattle and report remaining nights; outside December all doors open in preview mode. Opened doors persist in `localStorage`.
4. **Chapter IV — The Workshop** (`src/sections/04-Workshop/`): Vertical scroll drives a 4-screen horizontal track on desktop (vertical stack on mobile) with tooth-ratio meshing SVG brass gears (`BrassGear.jsx`), swaying lamps, live-ticking ledger, a 3D toy conveyor `<View>` (`Toys.jsx`), keyboard focus-into-view scrolling, and a self-tying ribbon gift parcel.
5. **Chapter V — The Letter** (`src/sections/05-Letter/`): Cream ruled stationery in Caveat handwriting with 280-character validation, a magnetic wax-seal button, a 3-fold → envelope → wax-seal thud → `MotionPathPlugin` paper-plane flight sequence, randomised Santa replies, and `localStorage` archive of recent sealed dispatches.
6. **Chapter VI — The Sleigh** (`src/sections/06-Sleigh/`): Fullscreen simplex-noise GLSL aurora (`aurora.frag`, CSS gradient on `"low"` tier), full moon, `MotionPathPlugin`-driven sleigh silhouette, sleigh bell audio synthesis, and chimney sparks.
7. **Chapter VII — The Tree** (`src/sections/07-Tree/`): 8 noise-displaced irregular pine cone layers, spiral garland, `InstancedMesh` bulb cascade (`300` / `200` / `120` by tier), extruded brass crown star bloom, and interactive raycast ornament hanging (5 primitive ornament types, max 40 persisted in `localStorage`, plus `"Hang at random"` and `"Shake it off"`).
8. **Chapter VIII — Midnight Post** (`src/sections/08-Finale/`): Single-stroke SVG `"Merry Christmas"` calligraphy drawn on scroll, live countdown, `"Reduce motion"` accessibility toggle, and global keyboard easter eggs (`"snow"` triggers a 10s blizzard; `"ho ho ho"` turns the cursor into a sleigh for 8s).

## Customising Copy & Colours

- **Copy**: Every headline, countdown label, 24 advent notes, 10 letter replies, toy names, and footer lines live in [src/content/copy.js](src/content/copy.js).
- **Colours & Typography**: All palette tokens (`--ink`, `--ink-2`, `--midnight`, `--ember`, `--candle`, `--snow`, `--frost`, `--holly`) live in [src/styles/tokens.css](src/styles/tokens.css), and self-hosted variable font scales live in [src/styles/typography.css](src/styles/typography.css).

## Deviations from `PROJECT_BRIEF.md`

- **JavaScript + JSX + JSDoc (Section 0 Language Override)**: Per the Section 0 override, the codebase uses plain JavaScript (`.js`/`.jsx`) with JSDoc annotations, `@eslint/js` + `eslint-plugin-react` + `eslint-plugin-react-hooks` + `eslint-plugin-jsx-a11y`, and runtime `localStorage` validation in `src/lib/storage.js` instead of TypeScript.
- **`three` pinned to `0.182.0`**: `three@0.183+` logs a deprecation warning whenever `@react-three/fiber@9.8.2` instantiates `THREE.Clock` internally; pinning `0.182.0` satisfies all peer dependencies while keeping development and production consoles free of warnings.
- **Display headline `line-height`**: Tuned `.headline-hero` to `0.98` and `.headline-chapter` to `1.04` in `src/styles/typography.css` so Fraunces Variable descenders (`g`, `q`, `y`) never clip inside GSAP `SplitText` `overflow: hidden` line masks.
- **Vite 8 Rolldown `manualChunks`**: Configured `manualChunks(id)` as a function in `vite.config.js` as required by Vite 8's Rolldown bundler.
