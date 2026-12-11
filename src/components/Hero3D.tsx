import { Suspense, lazy, useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowDown, MapPin, Move3d, Phone, RotateCcw } from 'lucide-react'
import { useStore, PRIMARY_PHONE } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { isWebGLAvailable, WebGLErrorBoundary } from '@/components/WebGLErrorBoundary'
import type { HeroCameraPreset } from '@/components/hero/HeroScene'

const HeroCanvas = lazy(async () => {
  const mod = await import('@/components/hero/HeroScene')
  return { default: mod.HeroCanvas }
})

export function Hero3D() {
  const { t, language } = useStore()
  const prefersReducedMotion = !!useReducedMotion()
  const [preset, setPreset] = useState<HeroCameraPreset>('truck')
  const [resetSignal, setResetSignal] = useState(0)
  const webglOk = useMemo(() => isWebGLAvailable(), [])
  const touchOnly = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
    []
  )

  const scrollToMenu = () => {
    document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const highlightTarget = language === 'te' ? 'రాజారాంపల్లి' : 'RAJARAMPALLI'
  const highlightIdx = t.heroTitle.indexOf(highlightTarget)

  return (
    <section className="overflow-x-hidden border-b border-border bg-background">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        {/* Left: Direct Editorial Copy */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <h1
            className={`heading-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-[2.75rem] ${language === 'te' ? 'telugu-text leading-[1.28]' : 'leading-[1.12]'
              }`}
          >
            {highlightIdx === -1 ? (
              t.heroTitle
            ) : (
              <>
                {t.heroTitle.slice(0, highlightIdx)}
                <span className="inline-block rounded-md border border-ferrari bg-ferrari-deep px-2.5 py-0.5 text-white shadow-sm">
                  {highlightTarget}
                </span>
                {t.heroTitle.slice(highlightIdx + highlightTarget.length)}
              </>
            )}
          </h1>

          <p
            className={`copy-pretty max-w-[46ch] text-sm leading-relaxed text-muted-foreground sm:text-base ${language === 'te' ? 'telugu-text' : ''
              }`}
          >
            {t.heroSubtitle}
          </p>

          <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-card p-3.5 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <span className="sr-only">{t.heroAddressLabel}</span>
                <p
                  className={`font-semibold text-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.heroLocation}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span
                className="mt-1.5 inline-block size-2 shrink-0 rounded-full bg-leaf"
                aria-hidden="true"
              />
              <div>
                <span className="sr-only">{t.heroHoursLabel}</span>
                <p
                  className={`font-medium text-foreground/85 ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.heroStatusOpen}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              variant="terracotta"
              onClick={scrollToMenu}
              className="gap-2 font-semibold"
            >
              <span className={language === 'te' ? 'telugu-text' : ''}>{t.heroOrderBtn}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              asChild
              className="gap-2 font-mono text-xs sm:text-sm"
            >
              <a href={`tel:${PRIMARY_PHONE.replace(/\s+/g, '')}`}>
                <Phone className="h-4 w-4 text-brass-deep" aria-hidden="true" />
                <span>{t.heroCallBtn}</span>
              </a>
            </Button>
          </div>
        </div>

        {/* Right: Warm Morning Studio 3D Viewport */}
        <div className="flex min-w-0 w-full flex-col gap-2.5 lg:col-span-7">
          <div className="relative h-[300px] w-full overflow-hidden rounded-xl border border-border bg-[#EFE7D8] shadow-[0_8px_30px_rgba(25,22,19,0.06)] sm:h-[400px]">
            {webglOk ? (
              <WebGLErrorBoundary
                fallbackTitle={t.webglUnavailableTitle}
                fallbackBody={t.webglUnavailableBody}
              >
                <Suspense
                  fallback={
                    <div
                      className="flex h-full items-center justify-center"
                      aria-busy="true"
                    >
                      <span className="sr-only">{t.heroLoadingScene}</span>
                      <span
                        className="h-9 w-9 animate-pulse rounded-full bg-brass/25"
                        aria-hidden="true"
                      />
                    </div>
                  }
                >
                  <HeroCanvas
                    preset={preset}
                    resetSignal={resetSignal}
                    reducedMotion={prefersReducedMotion}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-display text-base font-bold text-foreground">
                  {t.webglUnavailableTitle}
                </p>
                <p className="mt-1 max-w-[36ch] text-xs text-muted-foreground">
                  {t.webglUnavailableBody}
                </p>
              </div>
            )}

            {webglOk && (
              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-md border border-border bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground/85 shadow-sm backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>
                  {touchOnly ? t.heroHintTouch : t.heroHint}
                </span>
              </div>
            )}
          </div>

          {/* Camera Preset Bar cleanly below viewport so mobile never clips or overlaps */}
          {webglOk && (
            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2 sm:gap-2 sm:px-3">
              <div className="flex min-w-0 flex-wrap items-center gap-1">
                {(
                  [
                    ['truck', t.heroPresetTruck],
                    ['counter', t.heroPresetCounter],
                    ['overhead', t.heroPresetTop],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPreset(key)
                      setResetSignal((n) => n + 1)
                    }}
                    className={`tap-target rounded-md px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${preset === key ? 'focus-visible:ring-brass-soft' : 'focus-visible:ring-ring'} sm:px-2.5 sm:py-1.5 sm:text-xs ${preset === key
                      ? 'bg-tawa text-cotton'
                      : 'text-foreground/75 hover:bg-secondary hover:text-foreground'
                      } ${language === 'te' ? 'telugu-text' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreset('truck')
                  setResetSignal((n) => n + 1)
                }}
                aria-label={t.heroResetView}
                className="tap-target inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>{t.heroResetView}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
