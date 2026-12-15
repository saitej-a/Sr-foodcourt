import { Suspense, lazy, useRef } from 'react'
import { MotionConfig } from 'framer-motion'
import { StoreProvider, useStore, PRIMARY_PHONE } from '@/context/StoreContext'
import { Header } from '@/components/Header'
import { Hero3D } from '@/components/Hero3D'
import { MenuGrid } from '@/components/MenuGrid'
import { PairingsSection } from '@/components/PairingsSection'
import { GallerySection } from '@/components/GallerySection'
import { LocationsSection } from '@/components/LocationsSection'
import { FloatingTrayBar, OrderTray } from '@/components/OrderTray'
import { AnimationProvider } from '@/components/motion/AnimationProvider'
import { useSmoothScroll } from '@/lib/smoothScroll'
import { useReveal } from '@/lib/useReveal'

const FoodViewer3D = lazy(() =>
  import('@/components/FoodViewer3D').then((mod) => ({ default: mod.FoodViewer3D }))
)
const AdminPanel = lazy(() =>
  import('@/components/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
)

/** GSAP ScrollSmoother, paused whenever a dialog or the tray owns the screen. */
function SmoothScrolling() {
  const { trayOpen, viewerState, adminOpen } = useStore()
  useSmoothScroll(trayOpen || viewerState !== null || adminOpen)
  return null
}

function Footer() {
  const { t, language, trayCount } = useStore()
  const footerRef = useRef<HTMLElement>(null)
  useReveal(footerRef)

  return (
    <footer
      ref={footerRef}
      className={`border-t border-border bg-tawa text-cotton ${
        trayCount > 0 ? 'pb-20 sm:pb-16' : ''
      }`}
    >
      <div
        data-reveal
        className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-xs sm:flex-row sm:items-center sm:px-6"
      >
        <div className={`font-bold tracking-wide text-cotton ${language === 'te' ? 'telugu-text' : ''}`}>
          {t.footerRights}
        </div>
        <div className="flex flex-wrap items-center gap-5 text-cotton/75">
          <span className={language === 'te' ? 'telugu-text' : ''}>{t.footerHours}</span>
          <a
            href={`tel:${PRIMARY_PHONE.replace(/\s+/g, '')}`}
            className="font-mono font-semibold text-brass-soft hover:underline"
          >
            {t.footerPhone}
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AnimationProvider>
        <StoreProvider>
          <div className="min-h-dvh bg-background text-foreground">
            <Header />
            <SmoothScrolling />
            <div id="smooth-wrapper" className="overflow-x-clip">
              <div
                id="smooth-content"
                className="flex min-h-dvh flex-col bg-background text-foreground"
                style={{ paddingTop: 'var(--header-height)' }}
              >
                <main className="flex-1">
                  <Hero3D />
                  <MenuGrid />
                  <PairingsSection />
                  <GallerySection />
                  <LocationsSection />
                </main>
                <Footer />
              </div>
            </div>
            <FloatingTrayBar />
            <Suspense fallback={null}>
              <FoodViewer3D />
            </Suspense>
            <OrderTray />
            <Suspense fallback={null}>
              <AdminPanel />
            </Suspense>
          </div>
        </StoreProvider>
      </AnimationProvider>
    </MotionConfig>
  )
}
