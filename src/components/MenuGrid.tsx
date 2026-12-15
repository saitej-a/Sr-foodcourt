import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box, Check, Minus, Plus, Search, X } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { useReveal } from '@/lib/useReveal'
import { TextReveal } from '@/components/motion/TextReveal'
import { Flip, MOTION_OK, gsap, motionTier } from '@/lib/motion'
import { CATEGORY_LABELS } from '@/translations'
import type { DishCategory, FoodModelPreset, MenuItem, PlateType } from '@/types'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

const DISH_IMAGE: Record<FoodModelPreset, string> = {
  idli: '/dishes/idli.jpg',
  vada: '/dishes/vada.jpg',
  bonda: '/dishes/bonda.jpg',
  pesarattu: '/dishes/pesarattu.jpg',
  dosa: '/dishes/dosa.jpg',
  puri: '/dishes/puri.jpg',
  uthappa: '/dishes/uthappa.jpg',
}

function MenuCard({ item, index }: { item: MenuItem; index: number }) {
  const { language, t, tray, addToTray, updateTrayQuantity, openViewer } = useStore()
  const halfAllowed = item.allowHalfPlate !== false
  const [selectedPlate, setSelectedPlate] = useState<PlateType>('full')
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!halfAllowed && selectedPlate === 'half') {
      setSelectedPlate('full')
    }
  }, [halfAllowed, selectedPlate])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const primaryName = language === 'te' ? item.nameTe : item.nameEn
  const secondaryName = language === 'te' ? item.nameEn : item.nameTe
  const description = language === 'te' ? item.descriptionTe : item.descriptionEn
  const currentPrice = selectedPlate === 'half' ? item.halfPrice : item.fullPrice

  const plateEntry = tray.find((e) => e.itemId === item.id && e.plate === selectedPlate)
  const plateQty = plateEntry?.quantity ?? 0
  const totalDishQty = tray
    .filter((e) => e.itemId === item.id)
    .reduce((sum, e) => sum + e.quantity, 0)

  const handleAdd = () => {
    if (!item.available) return
    addToTray(item.id, selectedPlate)
    setJustAdded(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setJustAdded(false), 900)
  }

  const dishImage = DISH_IMAGE[item.modelPreset] ?? DISH_IMAGE.dosa

  return (
    <Card
      data-reveal="lift"
      className={`group flex h-full flex-col justify-between overflow-hidden hover:-translate-y-0.5 hover:border-tawa/60 hover:shadow-md ${!item.available ? 'opacity-65' : ''
        }`}
    >
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-[#EFE7D8]">
          <img
            src={dishImage}
            alt={primaryName}
            width={768}
            height={576}
            loading={index < 3 ? 'eager' : 'lazy'}
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.03] ${
              !item.available ? 'grayscale-[45%]' : ''
            }`}
          />
        </div>

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle
                className={`text-lg leading-snug ${language === 'te' ? 'telugu-text' : ''}`}
              >
                {primaryName}
              </CardTitle>
              <p
                className={`mt-0.5 text-xs font-medium text-muted-foreground ${language === 'en' ? 'telugu-text' : ''
                  }`}
              >
                {secondaryName}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {totalDishQty > 0 && (
                <Badge variant="brass" className="font-mono tabular-nums">
                  {totalDishQty} {t.inTray}
                </Badge>
              )}
              {!item.available ? (
                <Badge variant="muted">{t.soldOut}</Badge>
              ) : item.category ? (
                <Badge variant="default" className={language === 'te' ? 'telugu-text' : ''}>
                  {CATEGORY_LABELS[language][item.category]}
                </Badge>
              ) : null}
            </div>
          </div>

          {description && (
            <p
              className={`copy-pretty mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground ${language === 'te' ? 'telugu-text' : ''
                }`}
            >
              {description}
            </p>
          )}
        </CardHeader>
      </div>

      <div>
        <CardContent className="pb-4">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={primaryName}>
            <button
              type="button"
              role="radio"
              aria-checked={selectedPlate === 'half'}
              disabled={!halfAllowed}
              onClick={() => {
                if (halfAllowed) setSelectedPlate('half')
              }}
              className={`tap-target rounded-md border px-3 py-2 text-left transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${!halfAllowed
                ? 'cursor-not-allowed border-border bg-muted/60 text-muted-foreground opacity-65'
                : selectedPlate === 'half'
                  ? 'border-tawa bg-tawa text-cotton active:scale-[0.97]'
                  : 'border-border bg-background text-foreground hover:border-tawa/50 active:scale-[0.97]'
                }`}
            >
              <div
                className={`flex items-center justify-between gap-1 text-[11px] font-medium ${selectedPlate === 'half' && halfAllowed ? 'text-cotton/75' : 'text-muted-foreground'
                  } ${language === 'te' ? 'telugu-text' : ''}`}
              >
                <span>{t.halfPlate}</span>
                {!halfAllowed && (
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-terracotta">
                    {t.halfUnavailable}
                  </span>
                )}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums">
                ₹{item.halfPrice}
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedPlate === 'full'}
              onClick={() => setSelectedPlate('full')}
              className={`tap-target rounded-md border px-3 py-2 text-left transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedPlate === 'full'
                ? 'border-tawa bg-tawa text-cotton'
                : 'border-border bg-background text-foreground hover:border-tawa/50'
                }`}
            >
              <div
                className={`text-[11px] font-medium ${selectedPlate === 'full' ? 'text-cotton/75' : 'text-muted-foreground'
                  } ${language === 'te' ? 'telugu-text' : ''}`}
              >
                {t.fullPlate}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums">
                ₹{item.fullPrice}
              </div>
            </button>
          </div>
        </CardContent>

        <CardFooter className="gap-2 pt-0">
          {plateQty > 0 && item.available ? (
            <div className="flex h-11 flex-1 items-center justify-between rounded-md border border-tawa bg-tawa px-1.5 text-cotton sm:h-10">
              <button
                type="button"
                onClick={() => updateTrayQuantity(item.id, selectedPlate, -1)}
                aria-label={`Remove one ${primaryName}`}
                className="tap-target inline-flex size-11 items-center justify-center rounded text-cotton transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass sm:size-8"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs font-bold tabular-nums">
                {plateQty} × ₹{currentPrice}
              </span>
              <button
                type="button"
                onClick={() => updateTrayQuantity(item.id, selectedPlate, 1)}
                aria-label={`Add one more ${primaryName}`}
                className="tap-target inline-flex size-11 items-center justify-center rounded text-cotton transition-[background-color,transform] duration-150 hover:bg-white/10 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass sm:size-8"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Button
              className="flex-1 gap-1.5 font-semibold"
              variant={justAdded ? 'leaf' : 'terracotta'}
              disabled={!item.available}
              onClick={handleAdd}
            >
              {justAdded ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span className={`tabular-nums ${language === 'te' ? 'telugu-text' : ''}`}>
                {justAdded ? t.added : `${t.addToTray} · ₹${currentPrice}`}
              </span>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 px-3"
            onClick={() => openViewer(item, selectedPlate)}
            aria-label={`${t.view3d}: ${primaryName}`}
          >
            <Box className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            <span className={`text-xs font-semibold ${language === 'te' ? 'telugu-text' : ''}`}>
              {t.view3d}
            </span>
          </Button>
        </CardFooter>
      </div>
    </Card>
  )
}

export function MenuGrid() {
  const { menuItems, t, language } = useStore()
  const [categoryFilter, setCategoryFilter] = useState<'all' | DishCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return menuItems.filter((item) => {
      if (availableOnly && !item.available) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (!q) return true
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameTe.toLowerCase().includes(q) ||
        (item.descriptionEn?.toLowerCase().includes(q) ?? false) ||
        (item.descriptionTe?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [menuItems, categoryFilter, searchQuery, availableOnly])

  const categories: { key: 'all' | DishCategory; label: string }[] = [
    { key: 'all', label: t.categoryAll },
    { key: 'tawa', label: t.categoryTawa },
    { key: 'steamed', label: t.categorySteamed },
    { key: 'fried', label: t.categoryFried },
  ]

  const sectionRef = useRef<HTMLElement>(null)
  useReveal(sectionRef)

  // Filtering re-flows the grid; Flip carries each card from its old slot to
  // its new one so the change reads as one movement instead of a jump cut.
  const gridRef = useRef<HTMLDivElement>(null)
  const flipState = useRef<Flip.FlipState | null>(null)
  const captureGrid = () => {
    if (!gridRef.current) return
    flipState.current = Flip.getState(gridRef.current.children)
  }

  useLayoutEffect(() => {
    const state = flipState.current
    flipState.current = null
    if (!state) return

    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const tween = Flip.from(state, {
        duration: motionTier() === 'phone' ? 0.35 : 0.75,
        ease: 'token-out',
        stagger: 0.02,
        simple: true,
      })
      return () => tween.kill()
    })
    return () => mm.revert()
  }, [filteredItems])

  return (
    <section ref={sectionRef} id="menu-section" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <TextReveal
            as="h2"
            className={`heading-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl ${language === 'te' ? 'telugu-text' : ''
              }`}
          >
            {t.menuTitle}
          </TextReveal>
          <p
            data-reveal
            className={`mt-1 text-sm font-medium text-muted-foreground ${language === 'te' ? 'telugu-text' : ''
              }`}
          >
            {t.menuSubtitle}
          </p>
        </div>

        <span data-reveal className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
          {filteredItems.length} / {menuItems.length}
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Dish categories">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                captureGrid()
                setCategoryFilter(cat.key)
              }}
              aria-pressed={categoryFilter === cat.key}
              className={`tap-target rounded-md border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${categoryFilter === cat.key
                ? 'border-tawa bg-tawa text-cotton'
                : 'border-border bg-card text-foreground/80 hover:border-tawa/50 hover:text-foreground'
                } ${language === 'te' ? 'telugu-text' : ''}`}
            >
              {cat.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              captureGrid()
              setAvailableOnly((v) => !v)
            }}
            aria-pressed={availableOnly}
            className={`tap-target rounded-md border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${availableOnly
              ? 'border-leaf bg-leaf-soft text-leaf'
              : 'border-border bg-card text-muted-foreground hover:border-tawa/50 hover:text-foreground'
              } ${language === 'te' ? 'telugu-text' : ''}`}
          >
            {t.menuAvailableOnly}
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="menu-search-input"
            name="menuSearch"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.menuSearchPlaceholder}
            aria-label={t.menuSearchPlaceholder}
            className="pl-9 pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="tap-target absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card py-12 text-center">
          <p className={`text-sm font-semibold text-foreground ${language === 'te' ? 'telugu-text' : ''}`}>
            {t.menuEmptyFilter}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCategoryFilter('all')
              setSearchQuery('')
              setAvailableOnly(false)
            }}
          >
            {t.menuClearFilter}
          </Button>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <MenuCard key={item.id} item={item} index={index} />
          ))}
        </div>
      )}
    </section>
  )
}
