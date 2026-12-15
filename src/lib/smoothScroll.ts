import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'

let lenis: Lenis | null = null

const HEADER_GAP = 16
const ANCHOR_DURATION = 1.8

function isFinePointerDevice(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
}

function headerOffset() {
  const header = document.querySelector('header')
  return (header instanceof HTMLElement ? header.offsetHeight : 0) + HEADER_GAP
}

function scrollPaddingTop() {
  const value = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  return Number.isNaN(value) ? 0 : value
}

function nativeBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0, { duration: ANCHOR_DURATION })
    return
  }
  window.scrollTo({ top: 0, behavior: nativeBehavior() })
}

export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) {
    // Lenis already subtracts the root's scroll-padding: offset the difference
    // so the section clears the sticky header by the same gap in both paths.
    lenis.scrollTo(target, {
      offset: scrollPaddingTop() - headerOffset(),
      duration: ANCHOR_DURATION,
    })
    return
  }
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - headerOffset(),
    behavior: nativeBehavior(),
  })
}

/**
 * Buttery wheel scrolling for the whole page, driven by the same ticker as
 * every GSAP tween so scroll and reveals never disagree by a frame.
 * Touch keeps the browser's own momentum (Lenis only smooths the wheel), so
 * the hero drag and iOS rubber-banding behave exactly as before.
 * `locked` halts Lenis while a dialog, sheet or tray owns the screen.
 */
export function useSmoothScroll(locked = false) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!isFinePointerDevice()) return

    const instance = new Lenis({
      lerp: 0.055,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      smoothWheel: true,
      autoRaf: false,
    })
    lenis = instance

    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      if (lenis === instance) lenis = null
    }
  }, [])

  useEffect(() => {
    if (!lenis) return
    if (locked) lenis.stop()
    else lenis.start()
  }, [locked])

  // In-page anchors glide through Lenis instead of jumping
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

      // Keyboard activation (skip link) moves focus with the scroll
      if (event.detail === 0) {
        target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Back/forward navigation and the bfcache restore a scroll position, but the
  // triggers still hold the old measurements: re-measure before they fire.
  useEffect(() => {
    const resync = () => {
      lenis?.resize()
      ScrollTrigger.refresh()
    }
    window.addEventListener('pageshow', resync)
    window.addEventListener('popstate', resync)
    return () => {
      window.removeEventListener('pageshow', resync)
      window.removeEventListener('popstate', resync)
    }
  }, [])

  // Text, filters and language switches change section heights: re-measure
  useEffect(() => {
    let frame = 0
    let last = 0
    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const now = performance.now()
        if (now - last < 250) return
        last = now
        ScrollTrigger.refresh()
      })
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(document.body)
    document.fonts?.ready.then(refresh).catch(() => {})
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])
}
