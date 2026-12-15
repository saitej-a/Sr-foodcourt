import { gsap, ScrollTrigger, SplitText, Flip } from '@/lib/gsap'

/**
 * One place for the motion language: the queries, the timings and the tiers.
 * Every component reads from here so a change to "how the site moves" is a
 * single edit instead of a hunt through tweens.
 */

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const MOTION_REDUCED = '(prefers-reduced-motion: reduce)'

/** Same curve as --ease-out / --ease-out-expo in index.css. */
export const EASE = 'token-out'

/** Seconds, for GSAP. Micro-interactions 350–500 ms, reveals 1.1–1.4 s, hero 1.6–1.9 s. */
export const DUR = {
  micro: 0.36,
  ui: 0.5,
  reveal: 1.3,
  hero: 1.8,
} as const

/** Seconds between siblings in a staggered group. */
export const STAGGER = {
  cards: 0.12,
  lines: 0.15,
  hero: 0.13,
} as const

export type MotionTier = 'phone' | 'tablet' | 'desktop'

const TIER_QUERIES: [MotionTier, string][] = [
  ['phone', '(max-width: 639px)'],
  ['tablet', '(min-width: 640px) and (max-width: 1023px)'],
  ['desktop', '(min-width: 1024px)'],
]

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(MOTION_REDUCED).matches
}

export function motionTier(): MotionTier {
  if (typeof window === 'undefined') return 'desktop'
  const match = TIER_QUERIES.find(([, query]) => window.matchMedia(query).matches)
  return match ? match[0] : 'desktop'
}

/** How far a reveal travels on entry. Phones get less travel: cheaper, calmer. */
export function revealDistance(tier: MotionTier): number {
  return tier === 'phone' ? 12 : 28
}

export function revealDuration(tier: MotionTier): number {
  return tier === 'phone' ? 0.45 : DUR.reveal
}

export function revealStagger(tier: MotionTier): number {
  return tier === 'phone' ? 0.05 : STAGGER.cards
}

let configured = false

/**
 * Global GSAP defaults, applied once on mount. `ignoreMobileResize` stops
 * ScrollTrigger refreshing (and therefore re-measuring every trigger) each
 * time the phone URL bar slides in and out.
 */
export function configureMotion() {
  if (configured) return
  configured = true
  ScrollTrigger.config({ ignoreMobileResize: true })
  gsap.defaults({ ease: EASE, overwrite: 'auto' })
}

export { gsap, ScrollTrigger, SplitText, Flip }
