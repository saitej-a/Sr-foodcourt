import { Check } from 'lucide-react'
import { ACCOMPANIMENTS, useStore } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'

export function PairingsSection() {
  const { language, t, selectedPairings, togglePairing, clearPairings } = useStore()

  return (
    <section id="pairings-section" className="border-t border-border bg-tawa text-cotton">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col gap-3 lg:col-span-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-brass-soft">
              {t.pairingsEyebrow}
            </span>
            <h2
              className={`heading-balance font-display text-2xl font-extrabold tracking-tight text-cotton sm:text-3xl ${
                language === 'te' ? 'telugu-text leading-snug' : 'leading-tight'
              }`}
            >
              {t.pairingsTitle}
            </h2>
            <p
              className={`copy-pretty text-sm leading-relaxed text-cotton/75 ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.pairingsSubtitle}
            </p>

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
              <span className="font-mono text-xs text-brass-soft">
                {selectedPairings.length} / {ACCOMPANIMENTS.length}{' '}
                <span className={language === 'te' ? 'telugu-text font-sans' : ''}>
                  {t.pairingsSelectedCount}
                </span>
              </span>
              {selectedPairings.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearPairings}
                  className="h-8 text-xs text-cotton/75 hover:bg-white/10 hover:text-cotton"
                >
                  {t.pairingsClear}
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-3">
            {ACCOMPANIMENTS.map((item) => {
              const isSelected = selectedPairings.includes(item.id)
              const primaryName = language === 'te' ? item.nameTe : item.nameEn
              const secondaryName = language === 'te' ? item.nameEn : item.nameTe
              const note = language === 'te' ? item.noteTe : item.noteEn

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => togglePairing(item.id)}
                  className={`tap-target flex flex-col justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-soft ${
                    isSelected
                      ? 'border-brass bg-[#26211B] text-cotton'
                      : 'border-white/15 bg-white/[0.03] text-cotton/90 hover:border-white/35 hover:bg-white/[0.06]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`font-display text-sm font-bold leading-snug ${
                          language === 'te' ? 'telugu-text' : ''
                        }`}
                      >
                        {primaryName}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          isSelected
                            ? 'border-brass bg-brass text-cotton'
                            : 'border-white/25 text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      </span>
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] text-cotton/60 ${
                        language === 'en' ? 'telugu-text' : ''
                      }`}
                    >
                      {secondaryName}
                    </div>
                  </div>

                  <p
                    className={`mt-3 text-xs leading-relaxed text-cotton/75 ${
                      language === 'te' ? 'telugu-text' : ''
                    }`}
                  >
                    {note}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
