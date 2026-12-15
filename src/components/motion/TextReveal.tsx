import {
  Children,
  createElement,
  isValidElement,
  useLayoutEffect,
  useRef,
  type ElementType,
  type ReactNode,
} from 'react'
import {
  DUR,
  MOTION_OK,
  STAGGER,
  ScrollTrigger,
  SplitText,
  gsap,
  motionTier,
} from '@/lib/motion'

/** Flattens children to the text they actually render, so the split only
 *  rebuilds when the words change — not on every parent re-render. */
function toText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(toText).join('')
  if (isValidElement(node)) return toText((node.props as { children?: ReactNode }).children)
  return Children.toArray(node).map(toText).join('')
}

type TextRevealProps = {
  children: ReactNode
  as?: ElementType
  className?: string
  id?: string
  /**
   * "lines" splits the text into masked lines that rise one after another —
   * for scroll-reached headings, where the fonts are already settled.
   * "block" lifts the whole element out of an overflow mask — for the hero,
   * which must not wait on font metrics to look right.
   */
  mode?: 'lines' | 'block'
  /** Play on mount (hero) instead of when scrolled into view. */
  onLoad?: boolean
  delay?: number
  duration?: number
  stagger?: number
}

/**
 * Masked text entrance. The text is real, selectable text at every moment:
 * the mask is a wrapping element, never a canvas or an image, and the final
 * state is the plain paragraph or heading.
 */
export function TextReveal({
  children,
  as = 'div',
  className,
  id,
  mode = 'lines',
  onLoad = false,
  delay = 0,
  duration,
  stagger,
  ...rest
}: TextRevealProps & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null)
  const linesTargetRef = useRef<HTMLSpanElement>(null)
  const textKey = toText(children)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const tier = motionTier()
      const isPhone = tier === 'phone'
      const speed =
        duration ??
        (onLoad ? (isPhone ? 0.6 : DUR.hero) : isPhone ? 0.5 : DUR.reveal)
      const step = stagger ?? (isPhone ? 0.06 : STAGGER.lines)
      const triggerStart = isPhone ? 'top 95%' : 'top 88%'
      const guardDelay = isPhone ? 0.75 : 2.5
      let played = false

      if (mode === 'block') {
        const inner = el.querySelector<HTMLElement>('[data-text-inner]')
        if (!inner) return
        // A wipe from below, not an overflow mask: clip-path can bleed past the
        // box (negative insets), so descenders, the highlight chip and its
        // shadow are never shaved off once the headline has landed.
        gsap.set(inner, {
          clipPath: 'inset(100% -12% -34% 0%)',
          opacity: 0.3,
          yPercent: 14,
          willChange: 'clip-path, transform, opacity',
        })
        const play = () => {
          if (played) return
          played = true
          gsap.to(inner, {
            clipPath: 'inset(-14% -12% -34% 0%)',
            opacity: 1,
            yPercent: 0,
            duration: speed,
            delay,
            ease: 'token-out',
            clearProps: 'clipPath,transform,opacity,willChange',
          })
        }
        if (onLoad) {
          play()
        } else {
          const trigger = ScrollTrigger.create({
            trigger: el,
            start: triggerStart,
            once: true,
            onEnter: play,
          })
          const guard = gsap.delayedCall(guardDelay, () => {
            if (!played && el.getBoundingClientRect().top < window.innerHeight) play()
          })
          return () => {
            trigger.kill()
            guard.kill()
          }
        }
        return
      }

      let split: SplitText | null = null
      let trigger: ScrollTrigger | null = null
      let guard: gsap.core.Tween | null = null
      const target = linesTargetRef.current ?? el

      const build = () => {
        split?.revert()
        split = SplitText.create(target, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'text-reveal-line',
        })
        gsap.set(split.lines, { yPercent: 110, willChange: 'transform' })
      }

      const play = () => {
        if (played || !split) return
        played = true
        gsap.to(split.lines, {
          yPercent: 0,
          duration: speed,
          delay,
          ease: 'token-out',
          stagger: step,
          clearProps: 'transform,willChange',
        })
      }

      build()

      // A line split is only correct once the fonts are in: rebuild the
      // (still hidden) lines when they arrive, then hand over to the trigger.
      let cancelled = false
      if (document.fonts?.status !== 'loaded') {
        document.fonts.ready.then(() => {
          if (cancelled || played) return
          build()
        })
      }

      if (onLoad || el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        play()
      } else {
        trigger = ScrollTrigger.create({ trigger: el, start: triggerStart, once: true, onEnter: play })
        guard = gsap.delayedCall(guardDelay, () => {
          if (!played && el.getBoundingClientRect().top < window.innerHeight) play()
        })
      }

      return () => {
        cancelled = true
        trigger?.kill()
        guard?.kill()
        split?.revert()
      }
    })

    return () => mm.revert()
  }, [textKey, mode, onLoad, delay, duration, stagger])

  const inner =
    mode === 'block' ? (
      <span data-text-inner className="block">
        {children}
      </span>
    ) : (
      <span key={textKey} ref={linesTargetRef} className="block">
        {children}
      </span>
    )

  return createElement(
    as,
    {
      ref,
      id,
      className: `text-reveal ${mode === 'block' ? 'text-reveal-block' : ''} ${className ?? ''}`,
      ...rest,
    },
    inner
  )
}
