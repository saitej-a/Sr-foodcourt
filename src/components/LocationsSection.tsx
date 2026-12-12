import { useRef } from 'react'
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useReveal } from '@/lib/useReveal'
import { TextReveal } from '@/components/motion/TextReveal'

export function LocationsSection() {
  const { locations, language, t } = useStore()
  const sectionRef = useRef<HTMLElement>(null)
  useReveal(sectionRef)

  return (
    <section
      ref={sectionRef}
      id="locations-section"
      className="border-t border-border bg-secondary/50"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-2 border-b border-border pb-4">
          <div>
            <TextReveal
              as="h2"
              className={`heading-balance font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.locationsTitle}
            </TextReveal>
            <p
              data-reveal
              className={`mt-1 text-sm font-medium text-muted-foreground ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.locationsSubtitle}
            </p>
          </div>
          <span
            data-reveal
            className={`font-mono text-xs font-semibold tabular-nums text-muted-foreground ${language === 'te' ? 'telugu-text font-sans' : ''}`}
          >
            {locations.length} {locations.length === 1 ? t.stopsSingle : t.stopsPlural}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {locations.map((loc) => {
            const name = language === 'te' ? loc.nameTe : loc.nameEn
            const address = language === 'te' ? loc.addressTe : loc.addressEn
            const timings = language === 'te' ? loc.timingsTe : loc.timingsEn
            const highlights = language === 'te' ? loc.highlightsTe : loc.highlightsEn

            return (
              <Card
                key={loc.id}
                data-reveal="lift"
                className="flex flex-col justify-between hover:-translate-y-0.5 hover:border-tawa/60"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className={language === 'te' ? 'telugu-text' : ''}>
                        {name}
                      </CardTitle>
                      <p
                        className={`mt-0.5 text-xs text-muted-foreground ${
                          language === 'en' ? 'telugu-text' : ''
                        }`}
                      >
                        {language === 'en' ? loc.nameTe : loc.nameEn}
                      </p>
                    </div>
                    <Badge variant={loc.active ? 'leaf' : 'brass'}>
                      {loc.active ? t.statusActive : t.statusComingSoon}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-2.5 text-sm text-foreground/85">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                    <div>
                      <span className={language === 'te' ? 'telugu-text' : ''}>{address}</span>
                      {loc.plusCode && (
                        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {loc.plusCode}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className={language === 'te' ? 'telugu-text' : ''}>{timings}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <a
                      href={`tel:${loc.phone.replace(/\s+/g, '')}`}
                      className="font-mono text-xs font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-terracotta"
                    >
                      {loc.phone}
                    </a>
                  </div>

                  {highlights && highlights.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1.5 pt-1">
                      {highlights.map((h) => (
                        <Badge
                          key={h}
                          variant="default"
                          className={`font-normal ${language === 'te' ? 'telugu-text' : ''}`}
                        >
                          {h}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="gap-2 pt-0">
                  {loc.mapsUrl && (
                    <Button variant="outline" size="sm" className="gap-1.5" asChild>
                      <a href={loc.mapsUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.openMaps}</span>
                      </a>
                    </Button>
                  )}
                  <Button variant="default" size="sm" className="gap-1.5" asChild>
                    <a href={`tel:${loc.phone.replace(/\s+/g, '')}`}>
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.callBranch}</span>
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
