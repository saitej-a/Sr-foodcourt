import { Lock, ShoppingBag } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

export function Header() {
  const { language, toggleLanguage, t, trayCount, setTrayOpen, setAdminOpen } = useStore()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <a
        href="#menu-section"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-tawa focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-cotton"
      >
        {t.skipToContent}
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <a href="#" className="tap-target flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-brass/70 bg-tawa font-display text-xs font-extrabold tracking-tight text-cotton shadow-sm">
            SR
          </div>
          <div className="leading-tight">
            <div
              className={`font-display text-sm font-extrabold tracking-tight text-foreground sm:text-base ${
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
          <a
            href="#menu-section"
            className="rounded px-1.5 py-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.navMenu}
          </a>
          <a
            href="#pairings-section"
            className="rounded px-1.5 py-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.navPairings}
          </a>
          <a
            href="#locations-section"
            className="rounded px-1.5 py-1 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.navLocations}
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <label className="tap-target flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground">
            <span className={language === 'en' ? 'text-foreground' : 'text-muted-foreground'}>
              EN
            </span>
            <Switch
              checked={language === 'te'}
              onCheckedChange={toggleLanguage}
              aria-label="Toggle English and Telugu"
              className="h-5 w-9"
            />
            <span
              className={`telugu-text ${
                language === 'te' ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              తెలుగు
            </span>
          </label>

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
            className="gap-2 font-semibold"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className={language === 'te' ? 'telugu-text' : ''}>{t.trayButton}</span>
            {trayCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded bg-brass px-1.5 font-mono text-[11px] font-bold tabular-nums text-tawa">
                {trayCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
