import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, ScrollSmoother, ScrollTrigger } from '@/lib/gsap'
import { MOTION_OK, prefersReducedMotion } from '@/lib/motion'

let smoother: ScrollSmoother | null = null
let suppressFocusScrollUntil = 0

const HEADER_GAP = 16
const TOUCH_SCROLL_DURATION = 1.0

function headerOffset() {
  const header = document.querySelector('header')
  return (header instanceof HTMLElement ? header.offsetHeight : 0) + HEADER_GAP
}

function scrollToPosition(targetY: number) {
  const y = Math.max(0, targetY)

  if (prefersReducedMotion()) {
    window.scrollTo({ top: y, behavior: 'auto' })
    return
  }

  if (smoother && smoother.smooth() > 0) {
    smoother.scrollTo(y, true)
    return
  }

  gsap.to(window, {
    duration: TOUCH_SCROLL_DURATION,
    scrollTo: { y, autoKill: true },
    ease: 'power3.inOut',
    overwrite: 'auto',
  })
}

export function scrollToTop() {
  scrollToPosition(0)
}

export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return

  if (smoother && smoother.smooth() > 0 && !prefersReducedMotion()) {
    const targetY = smoother.offset(target, 'top top') - headerOffset()
    smoother.scrollTo(Math.max(0, targetY), true)
    return
  }

  const targetY = target.getBoundingClientRect().top + window.scrollY - headerOffset()
  scrollToPosition(targetY)
}

/**
 * Butter-smooth GSAP ScrollSmoother for the whole page, natively integrated
 * with ScrollTrigger so scroll position and every reveal/parallax stay in lockstep.
 * Touch keeps the browser's own momentum (`smoothTouch: false`), so the 3D hero
 * drag and iOS/Android rubber-banding behave naturally.
 * `locked` pauses scrolling while a dialog, sheet or tray owns the screen.
 */
export function useSmoothScroll(locked = false) {
  const lockedRef = useRef(locked)
  lockedRef.current = locked

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const instance = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 1.05,
        ease: 'expo.out',
        smoothTouch: false,
        effects: true,
        ignoreMobileResize: true,
        onFocusIn: () => performance.now() >= suppressFocusScrollUntil,
      })
      smoother = instance
      if (lockedRef.current) {
        instance.paused(true)
      }

      return () => {
        if (smoother === instance) smoother = null
        instance.kill()
      }
    })

    return () => mm.revert()
  }, [])

  useEffect(() => {
    smoother?.paused(locked)
  }, [locked])

  // In-page anchors glide through GSAP ScrollSmoother / ScrollToPlugin instead of jumping
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const anchor = (event.target as Element | null)?.closest?.('a[href^="#"]')
      if (!(anchor instanceof HTMLAnchorElement)) return

      const id = (anchor.getAttribute('href') ?? '').slice(1)
      if (!id) {
        event.preventDefault()
        scrollToTop()
        return
      }

      const target = document.getElementById(id)
      if (!target) return
      event.preventDefault()
      scrollToId(id)

      // Keyboard activation (skip link) moves focus without letting ScrollSmoother snap mid-glide
      if (event.detail === 0) {
        suppressFocusScrollUntil = performance.now() + 300
        target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Back/forward navigation, bfcache, and late font loads re-measure ScrollTriggers
  useEffect(() => {
    const resync = () => {
      ScrollTrigger.refresh()
    }
    window.addEventListener('pageshow', resync)
    window.addEventListener('popstate', resync)
    document.fonts?.ready.then(resync).catch(() => {})
    return () => {
      window.removeEventListener('pageshow', resync)
      window.removeEventListener('popstate', resync)
    }
  }, [])
}
