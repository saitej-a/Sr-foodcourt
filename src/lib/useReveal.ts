import { useEffect, type RefObject } from 'react'
import {
  MOTION_OK,
  ScrollTrigger,
  gsap,
  motionTier,
  revealDistance,
  revealDuration,
  revealStagger,
} from '@/lib/motion'

/**
 * Scroll-triggered reveal for every `data-reveal` element inside `scope`.
 *
 * Variants, chosen per element with `data-reveal="<variant>"`:
 *   "up"   (default) — text and blocks rise into place
 *   "lift"           — cards rise and settle from 0.985 scale
 *   "fade"           — opacity only, for dense rows where travel would be noise
 *
 * Elements are grouped by the moment they enter the viewport (`ScrollTrigger.batch`),
 * so a row of cards arrives as one soft stagger instead of twelve separate pops.
 * Everything is inside `matchMedia`, so under `prefers-reduced-motion` nothing is
 * ever hidden — the page simply renders in its final state.
 */
export function useReveal(scope: RefObject<HTMLElement>, selector = '[data-reveal]') {
  useEffect(() => {
    const root = scope.current
    if (!root) return

    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const tier = motionTier()
      const distance = revealDistance(tier)
      const duration = revealDuration(tier)
      const stagger = revealStagger(tier)
      const isPhone = tier === 'phone'
      const targets = gsap.utils
        .toArray<HTMLElement>(selector, root)
        .filter((el) => el.dataset.motionRevealed !== 'true')
      if (!targets.length) return

      const done = new Set<HTMLElement>()
      const show = (batch: Element[]) => {
        const fresh = batch.filter((el) => !done.has(el as HTMLElement))
        if (!fresh.length) return
        fresh.forEach((el) => {
          done.add(el as HTMLElement)
          ;(el as HTMLElement).dataset.motionRevealed = 'true'
        })
        // One tween per variant: a batch mixing a heading and cards still
        // staggers as a single gesture.
        const groups = new Map<string, Element[]>()
        fresh.forEach((el) => {
          const variant = (el as HTMLElement).dataset.reveal || 'up'
          groups.set(variant, [...(groups.get(variant) ?? []), el])
        })
        groups.forEach((els, variant) => {
          gsap.to(els, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration,
            ease: 'token-out',
            stagger: variant === 'fade' ? stagger / 2 : stagger,
            overwrite: true,
            clearProps: 'transform,opacity,willChange',
          })
        })
      }

      // An element that enters from the bottom of the page can sit below the
      // trigger line at maximum scroll and never cross it, so anything already
      // on screen when scrolling stops is revealed too.
      const catchUp = () => {
        const viewport = window.innerHeight
        show(
          targets.filter((el) => {
            if (done.has(el)) return false
            const rect = el.getBoundingClientRect()
            return rect.top < viewport - 8 && rect.bottom > 0
          })
        )
      }

      targets.forEach((el) => {
        const variant = el.dataset.reveal || 'up'
        // No `will-change` here on purpose: promoting every card below the fold
        // to its own layer costs more on a software rasteriser than the tween
        // saves. The tween still clears the property afterwards for safety.
        gsap.set(el, {
          opacity: 0,
          y: variant === 'fade' ? 0 : distance,
          scale: variant === 'lift' ? 0.985 : 1,
        })
      })

      ScrollTrigger.batch(targets, {
        start: isPhone ? 'top 96%' : 'top 88%',
        once: true,
        interval: isPhone ? 0.04 : 0.12,
        batchMax: 6,
        onEnter: show,
      })

      // Content that is already on screen when the page settles (or that can
      // never cross the line at maximum scroll) shows up regardless.
      const settle = gsap.delayedCall(isPhone ? 0.18 : 0.4, catchUp)
      ScrollTrigger.addEventListener('scrollEnd', catchUp)
      window.addEventListener('load', catchUp)

      return () => {
        settle.kill()
        ScrollTrigger.removeEventListener('scrollEnd', catchUp)
        window.removeEventListener('load', catchUp)
      }
    })

    return () => mm.revert()
  }, [scope, selector])
}
