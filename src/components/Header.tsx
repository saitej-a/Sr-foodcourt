import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Lock, ShoppingBag } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

const NAV_LINKS = [
  { href: '#menu-section', key: 'navMenu' },
  { href: '#pairings-section', key: 'navPairings' },
  { href: '#gallery-section', key: 'navGallery' },
  { href: '#locations-section', key: 'navLocations' },
] as const

export function Header() {
  const { language, toggleLanguage, t, trayCount, setTrayOpen, setAdminOpen } = useStore()
  const [activeHref, setActiveHref] = useState<string>('')
  const headerRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const syncHeight = () => {
      document.documentElement.style.setProperty('--header-height', `${el.offsetHeight}px`)
    }
    syncHeight()
    const observer = new ResizeObserver(syncHeight)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Which section owns the middle of the screen right now, so the nav can mark
  // it. One observer, observed once: no scroll handler per frame.
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.querySelector<HTMLElement>(link.href)).filter(
      (el): el is HTMLElement => Boolean(el)
    )
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const inBand = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (inBand?.target.id) setActiveHref(`#${inBand.target.id}`)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const chooseLanguage = (next: 'en' | 'te') => {
    if (language !== next) toggleLanguage()
  }

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/[0.98] pt-[env(safe-area-inset-top)] md:bg-background/95 md:backdrop-blur-sm"
    >
      <a
        href="#menu-section"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-tawa focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-cotton"
      >
        {t.skipToContent}
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <a href="#" className="tap-target flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-brass/70 bg-tawa font-display text-xs font-extrabold tracking-tight text-cotton shadow-sm">
            SR
          </div>
          <div className="min-w-0 leading-tight">
            <div
              className={`truncate font-display text-sm font-extrabold tracking-tight text-foreground sm:text-base ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.brandName}
            </div>
            <div
              className={`hidden text-[11px] font-medium text-muted-foreground sm:block ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.brandTag}
            </div>
          </div>
        </a>

        {/* Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? 'true' : undefined}
              className="group relative rounded px-1.5 py-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:text-foreground"
            >
              {t[link.key]}
              <span
                aria-hidden="true"
                className="absolute inset-x-1 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 ease-out-expo group-hover:scale-x-100 group-aria-[current=true]:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div
            role="group"
            aria-label={t.languageToggleLabel}
            className="tap-target flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-1 text-xs font-semibold text-foreground sm:gap-2 sm:px-2 sm:py-1.5"
          >
            <button
              type="button"
              onClick={() => chooseLanguage('en')}
              aria-pressed={language === 'en'}
              className={`min-h-9 rounded px-1.5 transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0 sm:px-2 ${
                language === 'en' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              EN
            </button>
            <Switch
              checked={language === 'te'}
              onCheckedChange={toggleLanguage}
              aria-label={t.languageToggleLabel}
              className="hidden h-5 w-9 sm:inline-flex"
            />
            <button
              type="button"
              onClick={() => chooseLanguage('te')}
              aria-pressed={language === 'te'}
              className={`telugu-text min-h-9 rounded px-1.5 transition-[color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0 sm:px-1 ${
                language === 'te' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              తెలుగు
            </button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAdminOpen(true)}
            aria-label={t.navAdmin}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.navAdmin}</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={() => setTrayOpen(true)}
            aria-label={`${t.trayButton}${trayCount > 0 ? ` (${trayCount})` : ''}`}
            className="gap-2 px-3 font-semibold sm:px-4"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className={`hidden sm:inline ${language === 'te' ? 'telugu-text' : ''}`}>{t.trayButton}</span>
            {trayCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded bg-brass px-1.5 font-mono text-[11px] font-bold tabular-nums text-cotton">
                {trayCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Section navigation on phones, where the inline links are hidden */}
      <nav
        aria-label="Section navigation"
        className="border-t border-border/70 md:hidden"
      >
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto px-2 py-0.5">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`tap-target inline-flex items-center whitespace-nowrap rounded px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t[link.key]}
            </a>
          ))}
        </div>
      </nav>
    </header>
  )
}
