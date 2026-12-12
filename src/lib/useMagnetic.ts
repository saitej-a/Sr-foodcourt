import { useEffect, useRef } from 'react'
import { MOTION_OK, gsap } from '@/lib/motion'

/**
 * Magnetic pull: the control leans toward the pointer while it is close by,
 * and eases back on leave. Fine pointers on desktop only — on a touch screen
 * there is no hover to lean toward, and reduced motion users keep a still button.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.22) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const mm = gsap.matchMedia()
    mm.add(
      `${MOTION_OK} and (hover: hover) and (pointer: fine) and (min-width: 1024px)`,
      () => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'token-out' })
        const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'token-out' })

        const move = (event: PointerEvent) => {
          const rect = el.getBoundingClientRect()
          xTo((event.clientX - (rect.left + rect.width / 2)) * strength)
          yTo((event.clientY - (rect.top + rect.height / 2)) * strength * 0.8)
        }
        const reset = () => {
          xTo(0)
          yTo(0)
        }

        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', reset)
        return () => {
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerleave', reset)
          gsap.set(el, { clearProps: 'transform' })
        }
      }
    )

    return () => mm.revert()
  }, [strength])

  return ref
}
