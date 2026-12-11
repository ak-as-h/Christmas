# PROJECT BRIEF v2 — "Midnight at the North Pole"
## A scroll-driven, animated Christmas experience (React, frontend only)

## 0. LANGUAGE OVERRIDE (this takes priority over every other section)
- This project uses JavaScript with JSX. Do NOT use TypeScript anywhere.
- Scaffold with the Vite "react" template (not "react-ts"). No tsconfig.json, no @types packages,
  no typescript-eslint.
- Every React component, section and 3D scene file uses the .jsx extension
  (e.g. App.jsx, main.jsx, Scene.jsx, Globe.jsx, sections/01-SnowGlobe/index.jsx).
- Files with no JSX in them (lib/gsap.js, lib/lenis.js, lib/audio.js, lib/date.js, lib/storage.js,
  lib/device.js, lib/webgl.js, store/useStore.js, content/copy.js, hooks like useInView.js,
  vite.config.js, eslint.config.js, tests/smoke.spec.js) use .js.
- Shaders stay as .glsl/.vert/.frag files, imported with Vite's ?raw suffix.
- Everywhere this brief says ".tsx", ".ts", "TypeScript", "strict mode" or "no any", read it as the
  equivalent .jsx/.js file in plain JavaScript.
- Replace type safety with discipline instead:
  - Add JSDoc comments (@param, @returns, @typedef) to every shared hook, utility, store and
    component prop set, so the editor still shows hints.
  - ESLint uses @eslint/js recommended + eslint-plugin-react + eslint-plugin-react-hooks
    + eslint-plugin-jsx-a11y. `npm run lint` must pass with zero errors.
  - Validate all data read from localStorage in lib/storage.js (check shapes and fall back to defaults).
- The Definition of Done check becomes: `npm run build`, `npm run lint` and the Playwright test pass
  with zero errors (there is no type-check step).

You are the lead frontend engineer and creative technologist on this project and you own it end to end:
architecture, visual design, animation, 3D, performance, accessibility, testing and polish.

How to work:
- First, save this entire brief as PROJECT_BRIEF.md in the repo root. Re-read it at the start of every phase.
- Work strictly in the phases in section 14. After each phase: run the dev server, open it in the browser,
  scroll through it, take screenshots at desktop (1440px) and mobile (375px) widths, check the console,
  and fix every issue before moving on. Summarise what was done and what was verified at the end of each phase.
- Do not ask me for assets. Every visual is built in code: procedural 3D, SVG, shaders, CSS.
  No stock photos, no downloaded 3D models, no audio files.
- If something in this brief turns out to be technically impossible or clearly worse than an alternative,
  pick the better solution, note the deviation in README.md, and keep going.

====================================================================================================
## 1. CREATIVE DIRECTION (this overrides any default instinct)

The site is ONE continuous night told as a story. The user scrolls from a snow globe in the night sky,
falls into a sleeping village, opens an advent calendar, walks through Santa's workshop, writes a letter,
watches the sleigh cross the moon, and finally lights and decorates a giant Christmas tree.
Every chapter hands off to the next with a transition. There are no hard section breaks.

Mood: an antique storybook crossed with a cinematic film title sequence. Warm candlelight against cold
blue moonlight, paper grain, wax seals, brass, hand-set serif typography, confident editorial layouts.
Quality bar: an Awwwards / FWA "Site of the Day" level Christmas experience.

### HARD "DO NOT" LIST (this is what stops it looking like an AI-generated website)
- No purple/blue gradients, no neon-on-black "tech" look, no glassmorphism cards.
- No "hero → 3 feature cards → testimonials → CTA" template. No card grids with an icon on top.
- No emojis as icons. No generic icon packs on display (no Lucide/Heroicons). Draw custom SVGs.
- No Inter, Roboto, Poppins or Montserrat.
- No centred-everything layouts. Use asymmetry, oversized type, overlapping layers, editorial grids.
- No cartoon clip-art Santa. Santa is never shown directly; he is implied (sleigh silhouette against the moon,
  bootprints in snow, a reply to a letter).
- No lorem ipsum. Write real, warm, slightly witty copy in the voice of the examples below.

### Colour tokens (CSS custom properties in styles/tokens.css, used everywhere)
--ink:      #0B1A14   deep pine night (main background)
--ink-2:    #12261D   raised surfaces
--midnight: #0E1A2B   sky
--ember:    #B3261E   Christmas red (accent only)
--candle:   #E8B04B   warm gold light, glows, the star
--snow:     #F3EDE2   warm paper white (main text)
--frost:    #9FB8C8   cold moonlight (secondary text)
--holly:    #2F5D3A   green accent
Rule: on any screen ~80% ink/midnight, ~15% snow, ≤5% ember/candle. Restraint makes the glow special.
Body text must meet 4.5:1 contrast.

### Typography (self-hosted via @fontsource / @fontsource-variable, preloaded)
- Display: Fraunces variable (use the opsz, wght, SOFT and WONK axes). Giant headlines.
  Animate the axes (wght 300→800, SOFT 0→100) on hover and on scroll for key headlines.
- Body: Instrument Sans.
- Utility / labels / counters: JetBrains Mono, uppercase, letter-spacing 0.2em, small sizes.
- Handwriting (letter chapter only): Caveat.
- Headline scale: clamp(4rem, 12vw, 14rem), line-height 0.85, slight negative tracking.

### Texture
- A fixed full-screen film-grain overlay (pre-rendered SVG feTurbulence tile as a CSS background, animated
  by shifting background-position in steps). Opacity ~0.06, mix-blend-mode: overlay, pointer-events: none.
- A soft vignette on every 3D scene.

====================================================================================================
## 2. TECH STACK (use exactly this; check peer dependencies before installing)

- Vite + React 19 + TypeScript (strict mode)
- three, @react-three/fiber v9, @react-three/drei v10, @react-three/postprocessing v3
- gsap (latest) with ScrollTrigger, SplitText, MotionPathPlugin, CustomEase, Observer.
  All GSAP plugins are free; use the official ones. Register them once in lib/gsap.ts.
  Use @gsap/react's useGSAP hook for scoped animations and automatic cleanup.
- GSAP handles ALL animation, including UI micro-interactions. Do NOT install framer-motion or motion.
- lenis for smooth scrolling, synced to GSAP: lenis.on('scroll', ScrollTrigger.update) and
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0).
- zustand for global state (sound, active chapter, quality tier, reduced motion, letters, ornaments, advent doors).
- Styling: CSS Modules + global tokens.css. No Tailwind.
- Sound: Web Audio API only, synthesised in code.
- No backend. Persistence is localStorage only, always wrapped in try/catch with safe defaults.
- Tooling: ESLint (typescript-eslint + react-hooks), Prettier, Playwright for a smoke test.

====================================================================================================
## 3. ARCHITECTURE

### 3.1 Folder structure
src/
  main.tsx, App.tsx
  styles/       tokens.css, global.css, typography.css
  lib/          gsap.ts, lenis.ts, audio.ts, date.ts, storage.ts, device.ts (quality tier),
                useReducedMotion.ts, useInView.ts, webgl.ts (capability check)
  store/        useStore.ts
  content/      copy.ts (ALL user-facing text lives here)
  components/   Preloader/ Cursor/ Grain/ SoundToggle/ ChapterRail/ Countdown/ SnowLayer/
                MagneticButton/ ErrorBoundary/ Header/
  sections/     01-SnowGlobe/ 02-Village/ 03-Advent/ 04-Workshop/ 05-Letter/ 06-Sleigh/ 07-Tree/ 08-Finale/
  three/
    Scene.tsx            (the single persistent Canvas)
    shaders/             snow.vert/frag, aurora.frag, fresnelGlass.frag, stars.frag
    SnowParticles.tsx, Globe.tsx, MiniVillage.tsx, Toys.tsx, ChristmasTree.tsx, Ornament.tsx, Aurora.tsx
  fallbacks/    static SVG versions of each 3D scene
Each section = index.tsx + styles.module.css. Each chapter is code-split with React.lazy + Suspense.

### 3.2 ONE WebGL canvas (important)
- Render a single persistent <Canvas> fixed behind the page (three/Scene.tsx), with
  eventSource set to the app root and eventPrefix "client" so DOM and 3D both receive pointer events.
- Each 3D scene (globe, workshop toys, aurora, tree) is a drei <View> tracking a DOM placeholder element
  inside its section. Views render only while their section is in view. Never create a second Canvas.
- Canvas settings: dpr [1, 2] desktop / [1, 1.5] mobile, antialias on desktop only,
  powerPreference "high-performance". Use drei <PerformanceMonitor> to step the quality tier down
  (reduce particles, disable bloom, lower dpr) when frame rate drops, and <AdaptiveDpr>.
- Postprocessing (Bloom, Vignette) is applied per-view where needed, with bloom disabled on the "low" tier.

### 3.3 Quality tiers (lib/device.ts)
- "high": desktop with a good GPU. "medium": default / tablets. "low": phones, low hardwareConcurrency,
  low deviceMemory, or PerformanceMonitor decline.
- Every particle count, shader option and post effect in this brief reads from the tier.

### 3.4 Fallbacks and robustness
- lib/webgl.ts checks WebGL2 support. If unavailable, or on webglcontextlost, swap every View for its
  styled static SVG fallback (fallbacks/). The site must remain beautiful and complete without WebGL.
- Wrap the Canvas and each chapter in an ErrorBoundary that renders the fallback instead of crashing.
- All event listeners, GSAP timelines, ScrollTriggers and Lenis are cleaned up on unmount (useGSAP context).

====================================================================================================
## 4. GLOBAL SYSTEMS

### 4.1 Preloader ("Lighting the candles")
- Full screen --ink. Centre: an SVG candle with a flickering flame (animated path + blurred glow).
- Bottom-left: mono counter 000 → 100 driven by real readiness: document.fonts.ready + the first chapter's
  lazy chunk + the Canvas's first rendered frame. Enforce a minimum duration of 1.8s.
- Label: "LIGHTING THE CANDLES". Never show the word "Loading".
- Exit: the flame scales up into a warm circle that wipes outward (clip-path: circle()) to reveal the hero,
  then the hero headline reveal begins. Scroll is locked until the preloader exits.

### 4.2 Header
- Top-left wordmark "North Pole · Night Post" in Fraunces italic.
- Top-right: live countdown (4.4) + sound toggle (section 6).
- Header hides on scroll down and returns on scroll up (GSAP, yPercent).

### 4.3 Custom cursor
- 8px --snow dot + 36px ring following with lerp 0.15 (gsap.quickTo).
- The ring morphs by context via data-cursor attributes: over links/buttons it grows and shows a mono label
  ("OPEN", "SHAKE", "WRITE", "LIGHT", "HANG"); over 3D views it becomes a slowly rotating six-armed snowflake.
- A faint frost trail (max 40 fading particles) on a small 2D canvas.
- Disabled on touch devices and with prefers-reduced-motion. The native cursor is never hidden for
  keyboard users or inside text inputs.

### 4.4 Live countdown (lib/date.ts)
- Uses the user's local time. Counts down to Dec 25 00:00 of the current year.
  On Dec 25 show "IT'S CHRISTMAS". After Dec 25, count to next year's Christmas.
- Format: "13 NIGHTS · 17 HRS · 04 MIN" in mono. Changing digits roll vertically like a slot machine.
- Updates once per second with a single shared interval.

### 4.5 Chapter rail + smooth scroll
- Lenis smooth scroll (lerp 0.1) on desktop. On touch devices use native scroll (no Lenis).
- ScrollTrigger.config({ ignoreMobileResize: true }) to stop pinned sections jumping when the mobile
  address bar shows/hides. Use ScrollTrigger.refresh() after fonts load and after lazy chapters mount.
- Right edge: vertical rail with Roman numerals I–VIII. The active chapter fills in --candle; hover shows its
  title in mono; click scrolls to it. Rendered as a <nav> with buttons and aria-current.

### 4.6 Global snow layer + snow accumulation on headlines (signature detail)
- A fixed pointer-events-none 2D canvas with gentle background snow: 3 parallax depth layers.
  150 flakes (high) / 100 (medium) / 50 (low). Scroll velocity from Lenis slightly stretches flakes into streaks.
- Snow ACCUMULATES on top of large headlines (elements with data-snowcap):
  - Cache each headline's rect in a list. Update the cache ONLY on scroll and resize, throttled to one update
    per animation frame. NEVER call getBoundingClientRect inside the per-frame snow loop.
  - Each headline has a height-map array (one value per ~4px). Flakes landing within its top edge add to the
    map; the drift is drawn as a soft white shape, capped at 8px tall, smoothed between neighbours.
  - When a headline leaves the viewport its drift slowly melts.
- Pause the snow loop when the tab is hidden (visibilitychange).

### 4.7 Text animation
- Use GSAP SplitText (lines, words, chars) with its built-in aria handling and autoSplit for resize.
- Default reveal: chars rise from yPercent 110 with rotationX -80, transformOrigin "50% 100%",
  stagger 0.02, ease "expo.out", inside overflow-hidden line masks.

### 4.8 Magnetic buttons + links
- Buttons pull toward the cursor within 80px (gsap.quickTo, spring back on leave).
- Links: underline draws in from the left on hover and exits to the right on leave.

====================================================================================================
## 5. THE CHAPTERS (in scroll order)

### CHAPTER I — The Snow Globe (hero, 100vh, then pinned for the transition)
- Night sky (--midnight) with procedural twinkling stars (points + shader).
- Centre-right: a large glass snow globe.
  - high/medium tier: MeshPhysicalMaterial (transmission 1, roughness 0.05, thickness 1.5, subtle iridescence).
  - low tier: a cheap custom fresnel-rim glass shader (transparent, bright rim, faint inner reflection).
  - Base: turned-wood LatheGeometry with a thin brass ring.
- Inside the globe: a miniature village built from primitives (box + cone houses, stacked-cone pines, a small
  church with a steeple). Windows are emissive --candle.
- Inside snow: GPU particles confined to the sphere (2000 high / 1200 medium / 600 low), animated entirely in
  the vertex shader via uniforms (time, shakeImpulse). No per-particle JS updates.
- Interaction:
  - Pointer movement tilts the globe slightly (spring, max 8°).
  - Click-and-drag on the globe (desktop) or a "Shake" button / double-tap (mobile) SHAKES it: set a shake
    impulse uniform that makes snow swirl, then decays over ~4s. Glass chime sound if sound is on.
  - Cursor label "SHAKE". The globe is also operable by keyboard (focusable button overlay, Enter = shake).
- Left side, overlapping the globe, the single <h1> in Fraunces:
  "The longest, / quietest, / brightest night."  (SplitText reveal after the preloader)
  Below it in mono: the countdown and "SCROLL TO FALL IN ↓" with a hand-drawn SVG arrow that redraws on loop.
- Post: Bloom (luminanceThreshold 0.6) so windows and stars glow; vignette.
- TRANSITION OUT (pinned, ~150vh, scrubbed): the camera flies into the globe. The glass fills the frame,
  refraction/distortion increases, then a white snow flash fades into Chapter II.
  If the true camera dive causes artefacts, fake it: scale the globe View with a DOM overlay plus the flash.

### CHAPTER II — The Sleeping Village (2.5D SVG parallax, pinned ~250vh)
- Layered SVG (deliberately not 3D, for contrast and performance): 6 depth layers of rooftops, chimneys,
  pine silhouettes and snowbanks from --ink-2 to --midnight, plus a huge --frost moon.
- Scroll moves the layers at different speeds and the viewer "walks" down the street.
- With scroll: windows light up one by one (--candle with a two-step flicker), chimneys puff smoke
  (blurred SVG blobs rising), bootprints appear in the snow leading forward.
- Three story lines appear one at a time at different positions, editorial-style:
  "Every window has a wish behind it." / "Every chimney is a door, tonight." / "Somebody is still awake."
- The last line leads to one window glowing brighter; scroll zooms into it → Chapter III.

### CHAPTER III — The Advent Calendar (interactive)
- Left: giant title "Twenty-four / small doors." Right: the calendar.
- 24 doors in an asymmetric mosaic (varied sizes, like a real wooden advent calendar), each with a Fraunces
  numeral, paper texture and thin gold border. Every door is a <button>.
- Logic uses the real local date:
  - In December, day ≤ today: unlocked. Click → a CSS 3D door swing (perspective 1200px, rotateY -110deg on
    the left hinge, GSAP) revealing a micro SVG animation and a one-line note. Write 24 unique surprises in
    copy.ts (a dancing mitten, a waving gingerbread man, a candle lighting, a ringing bell, a hopping robin,
    a falling star, steaming cocoa, a sled sliding past, etc.), each with a warm one-liner.
  - Future days: locked. Click → the door rattles and a mono tooltip says "NOT YET. COME BACK IN N NIGHTS."
  - Today's door pulses with a --candle glow.
  - Outside December: all doors unlocked in "preview" mode, with a small mono label saying so.
- aria-labels: "Day 7, opened" / "Day 7, unlocked" / "Day 19, locked, 8 nights to go".
- Opened doors persist in localStorage.

### CHAPTER IV — The Workshop (horizontal scroll, pinned)
- Desktop: vertical scroll drives a horizontal track ~4 screens wide (ScrollTrigger pin + scrub).
- Background: warm interior. SVG wooden beams; large brass gears that mesh correctly (adjacent gears rotate in
  opposite directions at tooth-ratio speeds); hanging lamps that sway gently.
- A conveyor belt along the bottom. A drei <View> shows low-poly toys built from primitives riding the belt:
  wooden train, rocking horse, spinning top, toy drum, gift boxes with ribbon. Toys rotate slowly; hovering one
  lifts and spins it and shows its name in mono.
- Large ledger-style panels (NOT a SaaS dashboard):
  "Toys finished tonight: 1,204,388" (ticks up live), "Cocoa consumed: an alarming amount",
  "Elves on break: 0 (allegedly)".
- The end of the track: a gift box ties its own ribbon (SVG stroke animation) → Chapter V.
- Keyboard: when an element inside the track receives focus, scroll the page so the track position
  brings that element into view.
- Mobile: the track becomes a vertical stack; the conveyor runs vertically.

### CHAPTER V — The Letter (main interactive moment)
- A sheet of cream paper (--snow, grain, faint ruled lines), slightly rotated, centred.
- Header in Caveat: "Dear Santa,". A labelled textarea renders in Caveat on the ruled lines (auto-growing,
  max 280 chars, live mono character counter). A name field below.
- A wax-seal styled magnetic button "Seal & Send" (deep --ember, embossed star).
- Send sequence (one GSAP timeline, ~3.5s):
  1. The paper folds in thirds (CSS 3D, two hinge folds).
  2. It slides into an envelope whose flap closes.
  3. A wax seal stamps down (scale 1.4 → 1 with squash) with a soft thud sound.
  4. The envelope becomes a paper plane and flies away along a curved MotionPathPlugin path with a sparkle trail.
  5. A note fades in: "Received. Filed under 'Nice'." + one of 10 warm randomised replies from copy.ts.
- "Letters sent from this device" counter + the last 3 letters shown as small sealed envelopes that can be reopened.
  Persist in localStorage.
- Validation: an empty letter makes the paper shake and shows "Even one word counts."
- The result message is announced via an aria-live region.

### CHAPTER VI — The Sleigh (cinematic, pinned ~200vh)
- Full-screen aurora: a drei <View> with a fullscreen shader plane (layered simplex noise, green → teal with
  faint ember edges, slow drift). Low tier: a static CSS gradient aurora with slow opacity drift.
- A huge moon. A sleigh-and-reindeer SILHOUETTE (one custom SVG path) travels a long curve across the sky using
  MotionPathPlugin (autoRotate) scrubbed to scroll, with a glittering trail.
- When it crosses the moon it is perfectly framed; text appears: "Right on time." Sleigh bells play (if sound on).
- Below, tiny rooftops; as the sleigh passes, gold sparks drop onto chimneys.

### CHAPTER VII — The Tree (3D showpiece)
- A drei <View>: a large procedural Christmas tree on a snowy ground plane.
  - ~8 stacked, slightly irregular cone layers with noise-displaced vertices and a soft pine material.
  - A garland: TubeGeometry spiralling around the tree.
  - Bulb lights along the spiral (300 high / 200 medium / 120 low) as an InstancedMesh, initially OFF.
  - Star on top: an extruded five-point star, brass, initially dark.
  - Camera slowly auto-orbits (OrbitControls: autoRotate, limited polar angle, zoom and pan disabled).
- A large magnetic button: "Light the tree".
- On click: bulbs switch on bottom → top in a cascading wave along the spiral (stagger by instance index, per-instance
  colour/emissive via instanced attributes), alternating --candle, --ember and --frost, each popping with a bloom
  flash. Then the star ignites with a strong bloom burst and a slow pulsing halo. The sky warms subtly. Chime arpeggio.
- Then "Decorate it." mode: a tray of 5 ornament types built from primitives (glass ball, bell, candy cane,
  pinecone, tiny star). Pick one, click the tree: raycast the tree mesh, place the ornament at the hit point
  oriented to the surface normal, with a little swing-on-hang animation. Max 40 ornaments.
  Persist positions in localStorage. A "Shake it off" button drops them all with a playful fall.
- Keyboard alternative: a "Hang at random" button that places the selected ornament on a random valid point.

### CHAPTER VIII — Finale & footer
- Dark and quiet. A hand-written "Merry Christmas" single-stroke SVG draws itself on scroll (stroke-dashoffset),
  in --candle, very large.
- Below in mono: the countdown again, then "MADE BY ALPHA · NORTH POLE, 2026".
- Easter eggs (global key listeners that IGNORE events when focus is in an input, textarea, select or
  contenteditable element):
  - Typing "snow" triggers a 10-second blizzard across the whole site (snow layer ×4 density, wind).
  - Typing "ho ho ho" turns the cursor into a tiny sleigh for 8 seconds.

====================================================================================================
## 6. SOUND (lib/audio.ts, Web Audio API only)
- OFF by default. Never autoplay. The toggle is a small brass bell in the header that swings when on,
  with aria-pressed and an accessible label.
- Create or resume the AudioContext ONLY inside the toggle's click handler (browser autoplay rules).
- Synthesised sounds:
  - Sleigh bells: short bursts of high-pass-filtered noise + a few detuned high sine partials (2–6 kHz),
    fast exponential decay, randomised timing.
  - Glass chime / bell: sine partials at inharmonic ratios (1, 2.76, 5.4, 8.9), long decay.
  - Wax seal thud: 80 Hz sine with a fast pitch drop + a short noise click.
  - Optional ambient bed: two detuned triangle waves through a lowpass filter, very quiet.
- Master gain 0.4. Every sound respects the toggle. Suspend the context when the tab is hidden.

====================================================================================================
## 7. MOTION PRINCIPLES
- Eases: "expo.out" for reveals, "power3.inOut" for transitions, elastic/back eases only for playful moments.
- Nothing linear except continuous loops (snow, gears, aurora).
- Durations: micro 0.2–0.3s, reveals 0.8–1.2s, set-piece transitions scrubbed to scroll.
- Every interactive element has hover and focus motion.
- DOM animation uses transform and opacity only. No animating layout properties.
- Use will-change only during active animations and remove it afterwards.

====================================================================================================
## 8. RESPONSIVE BEHAVIOUR
- Breakpoints: 480 / 768 / 1024 / 1440. Test at 375, 768, 1280 and 1920px.
- Mobile:
  - The globe sits above the headline; shaking via button or double-tap.
  - Workshop becomes a vertical stack.
  - Advent grid becomes 4 regular columns.
  - Cursor system off; Lenis off (native scroll).
  - Quality tier "low" unless the device proves capable.
- No horizontal page scroll at any width. Touch targets ≥ 44px.

====================================================================================================
## 9. PERFORMANCE (non-negotiable)
- 60fps on a mid-range laptop; smooth on a recent mid-range phone.
- Single Canvas with Views (section 3.2). Views render only when in view.
- Instancing for snow, lights, toys and stars. Particle motion in shaders.
- Code-split every chapter; lazy-load all 3D. Preload the display font.
- Dispose geometries, materials and textures created imperatively.
- Lighthouse targets: Performance ≥ 85 (desktop), Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
- Zero console errors or warnings in development and production builds.

====================================================================================================
## 10. ACCESSIBILITY
- prefers-reduced-motion: no Lenis, no scrubbed camera flights, no parallax, no cursor, no snow accumulation;
  replace with simple fades. 3D Views render a single static frame. All content and interactions stay reachable.
  Also offer an on-page "Reduce motion" toggle in the footer that sets the same mode.
- Semantic HTML: one <h1>, an <h2> per chapter, <header>, <main>, <nav>, <footer>.
- Fully keyboard-operable, with visible focus rings (2px --candle, 2px offset). Logical tab order.
- Decorative canvases and SVGs are aria-hidden; meaningful ones have labels.
- Form fields have visible labels; status messages use aria-live.
- Sound is never required to understand anything.

====================================================================================================
## 11. SEO & META
- <title> "Midnight at the North Pole", a meta description, theme-color #0B1A14.
- Open Graph + Twitter card tags, with an OG image (1200×630) generated at build time or created as a static
  PNG rendered from an SVG composition of the globe and headline.
- SVG favicon: a small lit candle. Also an apple-touch-icon.
- lang="en", proper viewport meta, a <noscript> message styled on brand.

====================================================================================================
## 12. CODE QUALITY
- TypeScript strict, no `any`. Small, focused components; shared hooks in lib/.
- ESLint + Prettier configured; `npm run lint` passes with zero errors.
- All copy in content/copy.ts; all colours and spacing via tokens.
- localStorage access only through lib/storage.ts (typed, versioned keys, try/catch).
- Playwright smoke test (tests/smoke.spec.ts): loads the page, waits for the preloader to finish, scrolls through
  all 8 chapters, opens an unlocked advent door, sends a letter, clicks "Light the tree", and asserts there are no
  console errors. Run it with reduced motion emulated as well.

====================================================================================================
## 13. COPY VOICE
Warm, quiet, slightly witty, never cheesy. Short sentences. Examples:
"The longest, quietest, brightest night." / "Somebody is still awake." / "Elves on break: 0 (allegedly)." /
"Received. Filed under 'Nice'." / "Even one word counts." / "Right on time."
Write all remaining copy (24 advent notes, 10 letter replies, toy labels, footer lines) in this voice.

====================================================================================================
## 14. BUILD PHASES (in order; verify each in the browser at 1440px and 375px before continuing)
1. Scaffold: Vite + React 19 + TS strict, install and verify the stack versions, ESLint/Prettier, tokens, fonts,
   grain, folder structure, storage, store, copy.ts, GSAP + Lenis wiring, single Canvas with View setup,
   WebGL check, error boundaries, quality tiers.
2. Global systems: preloader, header, countdown, sound engine, cursor, chapter rail, snow layer with headline
   accumulation, magnetic buttons, SplitText reveals.
3. Chapter I (globe, shake, camera-dive transition). This sets the quality bar; polish it fully before continuing.
4. Chapter II (parallax village) and Chapter III (advent calendar, real-date logic, persistence).
5. Chapter IV (horizontal workshop, gears, 3D toys, mobile stack, keyboard focus handling).
6. Chapter V (letter → fold → envelope → seal → paper plane, persistence, validation).
7. Chapter VI (aurora shader + sleigh motion path).
8. Chapter VII (procedural tree, light cascade, star, ornament placement) and Chapter VIII (finale, easter eggs).
9. Fallbacks: static SVG versions of every 3D scene; test with WebGL disabled.
10. Responsive, reduced-motion, accessibility and performance passes (profile with DevTools, fix frame drops).
11. SEO/meta, OG image, favicon. Playwright smoke test passing.
12. Final polish: tune transition timings so the whole scroll flows as one story; remove all console output;
    write README.md (setup, scripts, architecture, the single-canvas approach, how each chapter works,
    how to change copy and colours, any deviations from this brief).

====================================================================================================
## 15. DEFINITION OF DONE
- `npm install && npm run dev` works; `npm run build`, `npm run lint` and the Playwright test all pass with zero errors.
- All 8 chapters exist and flow into each other seamlessly; nothing looks like a template.
- Globe shake, advent doors, letter sequence, tree lighting and ornament placement work on desktop, mobile and keyboard.
- Countdown and advent locks use the real local date.
- No external images, models or audio files; everything is generated in code.
- The site is complete and attractive with WebGL disabled and with reduced motion on.
- 60fps on desktop in normal use; no console errors; Lighthouse targets met.
- It feels like an award-winning Christmas experience: cinematic, tactile and warm.
