# Architecture

## Stack
React 18 + TypeScript + Vite, Tailwind, framer-motion (dialogs' reduced-motion context only), react-three-fiber for the 3D truck and dish viewer, GSAP (ScrollSmoother, ScrollTrigger, ScrollToPlugin, SplitText, Flip) for smooth scroll and reveals.

## Motion layer

Everything motion-related goes through these files. Do not add a second animation path.

- `src/lib/gsap.ts` — the only place plugins are registered: ScrollTrigger, ScrollSmoother, ScrollToPlugin, CustomEase, SplitText, Flip. Defines the `token-out` ease (CustomEase conversion of `--ease-out`). Import gsap from here, never from `gsap` directly.
- `src/lib/motion.ts` — motion tokens: `EASE`, `DUR` (micro 0.22, ui 0.32, reveal 0.78, hero 1.05), `STAGGER`, the `MOTION_OK`/`MOTION_REDUCED` queries, `motionTier()` ('phone' | 'tablet' | 'desktop'), `revealDistance()`/`revealDuration()`, and `configureMotion()` (global gsap defaults + `ScrollTrigger.config({ ignoreMobileResize: true })`, run once by the provider).
- `src/components/motion/AnimationProvider.tsx` — mounts `configureMotion()`, exposes `{ reduced, tier }` through `useMotionState()`. Wraps the app inside `MotionConfig reducedMotion="user"` in `App.tsx`.
- `src/components/motion/TextReveal.tsx` — masked text entrance. `mode="block"` wipes the whole element with `clip-path` (hero, on load, no font dependency); `mode="lines"` uses `SplitText` with `mask: 'lines'`. Its effect depends on the text content, not the `children` identity, so a parent re-render does not replay the reveal.
- `src/components/motion/Parallax.tsx` — scrubbed depth layer. Desktop/tablet only; skipped under reduced motion.
- `src/lib/useReveal.ts` — scroll-batched reveal for every `[data-reveal]` in a section. Variants: `up` (default), `lift` (cards, 0.985 scale), `fade` (dense rows). Elements are marked `data-motion-revealed` so a re-mount cannot re-hide them, and a scroll-end/settle catch-up reveals anything already on screen.
- `src/lib/useMagnetic.ts` — pointer pull for one control (hero's Order button), fine pointers ≥1024 px only.
- `src/lib/smoothScroll.ts` — GSAP ScrollSmoother (`#smooth-wrapper` / `#smooth-content`), paused while a dialog/sheet owns the screen; anchors glide via ScrollSmoother / ScrollToPlugin; `pageshow`/`popstate`/fonts re-measure triggers.

## Sections
- Hero: load timeline in `Hero3D.tsx` (copy stagger excluding the h1, stage entrance) plus a scroll-linked drift on `[data-hero-viewport]`.
- Menu: `TextReveal` heading, `[data-reveal="lift"]` cards, and GSAP `Flip` on filter change (`captureGrid()` before the state update, `Flip.from` in a layout effect keyed on `filteredItems`).
- Pairings: `TextReveal` heading, card stagger, and a `Parallax` brass glow behind the band.
- Locations/Footer: `[data-reveal="lift"]` cards and `[data-reveal]` copy.
- Header: `IntersectionObserver` marks the section in the middle of the viewport (`aria-current`) and the nav underline is CSS (`scale-x`), not JS.

## Performance rules that are already load-bearing
- Reveals are transform/opacity only, `matchMedia`-gated, and never set `will-change` on below-fold targets.
- `HeroScene.tsx` probes the WebGL renderer before the canvas mounts (`detectSoftwareGl()`) so software renderers get dpr 1 and no shadows from the first frame, not after `onCreated`.
- Under `prefers-reduced-motion: reduce` no element is ever hidden: all reveals live inside `gsap.matchMedia(MOTION_OK)`.
- `FoodViewer3D.tsx` switches its canvas to `frameloop="demand"` when the renderer is software GL, and drops auto-rotate and steam there. Frames are requested by the camera tween, by `OrbitControls` change events and by `SteamParticles`, so the plate still moves on drag while an idle viewer paints nothing.

## Where to add a reveal
Put `data-reveal` (or `data-reveal="lift"`) on the element and make sure its section calls `useReveal(ref)`. Headings that should mask get `<TextReveal as="h2">`. Nothing global scans the DOM.
