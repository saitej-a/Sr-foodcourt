import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { MOTION_OK, gsap } from '@/lib/motion'

type ParallaxProps = {
  children: ReactNode
  /** Fraction of the element height travelled across the scroll range. 0.08–0.14 reads as depth. */
  speed?: number
  className?: string
  innerClassName?: string
  as?: ElementType
}

/**
 * Scroll-linked depth: the layer inside drifts against the page as it passes.
 * Scrubbed (not one-shot), transform only, and switched off entirely on phones
 * and for reduced-motion users — where parallax costs frames and buys nothing.
 */
export function Parallax({  children,
  speed = 0.1,
  className,
  innerClassName,
  as = 'div',
}: ParallaxProps) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const Tag = as as ElementType

  useLayoutEffect(() => {
    const outerEl = outer.current
    const innerEl = inner.current
    if (!outerEl || !innerEl) return

    const mm = gsap.matchMedia()
    mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
      const tween = gsap.fromTo(
        innerEl,
        { yPercent: -speed * 100 },
        {
          yPercent: speed * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: outerEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.4,
          },
        }
      )
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        gsap.set(innerEl, { clearProps: 'transform' })
      }
    })

    return () => mm.revert()
  }, [speed])

  return (
    <Tag ref={outer} className={className}>
      <div ref={inner} className={innerClassName ?? 'h-full w-full'}>
        {children}
      </div>
    </Tag>
  )
}
