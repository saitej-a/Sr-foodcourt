import { useEffect, useMemo, useState } from 'react'
import { MessageCircle, Minus, Phone, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { ACCOMPANIMENTS, PRIMARY_PHONE, PRIMARY_WHATSAPP, useStore } from '@/context/StoreContext'
import { scrollToId } from '@/lib/smoothScroll'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

export function OrderTray() {
  const {
    tray,
    trayOpen,
    setTrayOpen,
    trayTotal,
    trayCount,
    menuItems,
    locations,
    selectedPairings,
    diningMode,
    setDiningMode,
    orderNote,
    setOrderNote,
    language,
    t,
    updateTrayQuantity,
    removeFromTray,
    clearTray,
  } = useStore()

  const activeBranches = useMemo(() => locations.filter((l) => l.active), [locations])
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    activeBranches[0]?.id ?? locations[0]?.id ?? ''
  )

  useEffect(() => {
    const valid = activeBranches.some((b) => b.id === selectedBranchId)
    if (!valid) {
      setSelectedBranchId(activeBranches[0]?.id ?? locations[0]?.id ?? '')
    }
  }, [activeBranches, locations, selectedBranchId])

  const selectedBranch =
    activeBranches.find((b) => b.id === selectedBranchId) ?? activeBranches[0] ?? locations[0]

  const chosenPairings = useMemo(
    () => ACCOMPANIMENTS.filter((a) => selectedPairings.includes(a.id)),
    [selectedPairings]
  )

  const whatsappHref = useMemo(() => {
    const lines = tray
      .map((entry) => {
        const dish = menuItems.find((m) => m.id === entry.itemId)
        if (!dish) return null
        const price = entry.plate === 'half' ? dish.halfPrice : dish.fullPrice
        const plateLabel = entry.plate === 'half' ? 'Half Plate' : 'Full Plate'
        return `• ${dish.nameEn} (${plateLabel}) x${entry.quantity} = ₹${price * entry.quantity}`
      })
      .filter(Boolean)

    const branchText = selectedBranch ? `\nStop: ${selectedBranch.nameEn}` : ''
    const modeText = `\nService: ${diningMode === 'parcel' ? 'Takeout Parcel' : 'At Truck / Dine-In'}`
    const pairingText =
      chosenPairings.length > 0
        ? `\nChutneys/Podi: ${chosenPairings.map((p) => p.nameEn).join(', ')}`
        : ''
    const noteText = orderNote.trim() ? `\nNote: ${orderNote.trim()}` : ''

    const message = `Hello S R Food Court,\nNew Morning Breakfast Order:\n${lines.join('\n')}\nTotal: ₹${trayTotal}${branchText}${modeText}${pairingText}${noteText}`
    const cleanPhone = (selectedBranch?.phone || PRIMARY_WHATSAPP).replace(/\D/g, '')
    const targetPhone = cleanPhone.length >= 10 ? cleanPhone : PRIMARY_WHATSAPP
    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`
  }, [tray, menuItems, trayTotal, selectedBranch, diningMode, chosenPairings, orderNote])

  const callHref = `tel:${(selectedBranch?.phone || PRIMARY_PHONE).replace(/\s+/g, '')}`

  return (
    <Sheet open={trayOpen} onOpenChange={setTrayOpen}>
      <SheetContent side="right" className="flex flex-col justify-between">
        <div className="flex flex-1 flex-col overflow-hidden">
          <SheetHeader className="border-b border-border pb-4 pr-8">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-terracotta" aria-hidden="true" />
              <SheetTitle className={language === 'te' ? 'telugu-text' : ''}>
                {t.trayTitle}
              </SheetTitle>
              {trayCount > 0 && (
                <Badge variant="brass" className="font-mono tabular-nums">
                  {trayCount} {trayCount === 1 ? t.trayItemSingle : t.trayItemsCount}
                </Badge>
              )}
            </div>
            <SheetDescription className={language === 'te' ? 'telugu-text' : ''}>
              {selectedBranch
                ? language === 'te'
                  ? selectedBranch.nameTe
                  : selectedBranch.nameEn
                : t.brandName}
            </SheetDescription>
          </SheetHeader>

          {tray.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p
                  className={`text-sm font-bold text-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.trayEmpty}
                </p>
                <p
                  className={`mt-1 text-xs text-muted-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.trayEmptySub}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setTrayOpen(false)
                  requestAnimationFrame(() => scrollToId('menu-section'))
                }}
              >
                {t.trayBrowseMenu}
              </Button>
            </div>
          ) : (
            <div className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {activeBranches.length > 1 && (
                <div className="rounded-lg border border-border bg-secondary/50 p-3">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t.trayBranchLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeBranches.map((branch) => (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedBranchId(branch.id)}
                        className={`tap-target rounded-md border px-2.5 py-1 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${selectedBranch?.id === branch.id
                          ? 'border-tawa bg-tawa text-cotton'
                          : 'border-border bg-card text-foreground hover:border-tawa'
                          } ${language === 'te' ? 'telugu-text' : ''}`}
                      >
                        {language === 'te' ? branch.nameTe : branch.nameEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Service Mode Toggle */}
              <div className="rounded-lg border border-border bg-secondary/40 p-3">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.trayServiceLabel}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['parcel', t.trayServiceParcel],
                      ['dine-in', t.trayServiceDineIn],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDiningMode(mode)}
                      className={`tap-target rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${diningMode === mode
                        ? 'border-tawa bg-tawa text-cotton'
                        : 'border-border bg-card text-foreground hover:border-tawa/60'
                        } ${language === 'te' ? 'telugu-text' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tray Items */}
              {tray.map((entry) => {
                const dish = menuItems.find((m) => m.id === entry.itemId)
                if (!dish) return null
                const unitPrice = entry.plate === 'half' ? dish.halfPrice : dish.fullPrice
                const dishName = language === 'te' ? dish.nameTe : dish.nameEn
                const plateLabel = entry.plate === 'half' ? t.halfPlate : t.fullPlate

                return (
                  <div
                    key={`${entry.itemId}-${entry.plate}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate font-display font-bold text-foreground ${language === 'te' ? 'telugu-text' : ''
                          }`}
                      >
                        {dishName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className={language === 'te' ? 'telugu-text' : ''}>{plateLabel}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          ₹{unitPrice} × {entry.quantity} = ₹{unitPrice * entry.quantity}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-11 shrink-0 sm:size-8"
                        onClick={() => updateTrayQuantity(entry.itemId, entry.plate, -1)}
                        aria-label={`Decrease ${dishName} quantity`}
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <span className="w-6 text-center font-mono text-sm font-bold tabular-nums">
                        {entry.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-11 shrink-0 sm:size-8"
                        onClick={() => updateTrayQuantity(entry.itemId, entry.plate, 1)}
                        aria-label={`Increase ${dishName} quantity`}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-11 shrink-0 sm:size-8 text-muted-foreground hover:text-terracotta"
                        onClick={() => removeFromTray(entry.itemId, entry.plate)}
                        aria-label={`Remove ${dishName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )
              })}

              {/* Accompaniments Summary */}
              {chosenPairings.length > 0 && (
                <div className="rounded-lg border border-border bg-secondary/40 p-3">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t.trayAccompanimentsLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {chosenPairings.map((p) => (
                      <Badge key={p.id} variant="brass" className={language === 'te' ? 'telugu-text' : ''}>
                        {language === 'te' ? p.nameTe : p.nameEn}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Kitchen Note */}
              <div className="flex flex-col gap-1.5 pt-1">
                <label
                  htmlFor="tray-kitchen-note"
                  className={`text-xs font-semibold text-muted-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.trayNoteLabel}
                </label>
                <Input
                  id="tray-kitchen-note"
                  name="kitchenNote"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder={t.trayNotePlaceholder}
                  maxLength={140}
                />
              </div>
            </div>
          )}
        </div>

        {tray.length > 0 && (
          <SheetFooter className="border-t border-border pt-4">
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t.trayTotal}
              </span>
              <span className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
                ₹{trayTotal}
              </span>
            </div>

            <Button variant="terracotta" size="lg" className="w-full gap-2 font-semibold" asChild>
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>
                  {t.trayOrderWhatsApp}
                </span>
              </a>
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="gap-2" asChild>
                <a href={callHref}>
                  <Phone className="h-4 w-4 text-brass-deep" aria-hidden="true" />
                  <span className={language === 'te' ? 'telugu-text' : ''}>{t.trayCallNow}</span>
                </a>
              </Button>

              <Button
                variant="ghost"
                onClick={clearTray}
                className="text-muted-foreground hover:text-foreground"
              >
                {t.trayClear}
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export function FloatingTrayBar() {
  const { trayCount, trayTotal, trayOpen, setTrayOpen, t, language } = useStore()

  if (trayCount === 0 || trayOpen) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      role="region"
      aria-label={t.trayTitle}
    >
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-4 rounded-xl border border-brass/50 bg-tawa px-4 py-3 text-cotton shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md bg-brass text-cotton">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono text-xs font-semibold tabular-nums text-cotton/80">
              {trayCount} {trayCount === 1 ? t.trayItemSingle : t.trayItemsCount}
            </div>
            <div className="font-mono text-base font-extrabold tabular-nums text-cotton">
              ₹{trayTotal}
            </div>
          </div>
        </div>

        <Button
          variant="terracotta"
          size="sm"
          onClick={() => setTrayOpen(true)}
          className="h-10 px-4 font-semibold"
        >
          <span className={language === 'te' ? 'telugu-text' : ''}>{t.trayFloatingReview}</span>
        </Button>
      </div>
    </div>
  )
}
