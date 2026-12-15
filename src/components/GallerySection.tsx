import { useRef, useState } from 'react'
import { ExternalLink, MapPin } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { useReveal } from '@/lib/useReveal'
import { TextReveal } from '@/components/motion/TextReveal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface GalleryPhoto {
  id: string
  src: string
  width: number
  height: number
  featured?: boolean
  objectPosition?: string
  branchId: 'velgatoor' | 'sr-food-court-2'
  branchEn: string
  branchTe: string
  titleEn: string
  titleTe: string
  captionEn: string
  captionTe: string
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'truck-crowd',
    src: '/gallery/truck-crowd.jpg',
    width: 1024,
    height: 457,
    featured: true,
    objectPosition: '50% 45%',
    branchId: 'velgatoor',
    branchEn: 'Velgatoor Food Truck',
    branchTe: 'వెల్గటూర్ ఫుడ్ ట్రక్',
    titleEn: 'Morning rush at the SH 7 truck',
    titleTe: 'SH 7 ట్రక్ వద్ద ఉదయపు రద్దీ',
    captionEn: 'Regulars gathered around the counter for hot morning tiffins on State Highway 7.',
    captionTe: 'SH 7 హైవేపై వేడి వేడి ఉదయపు టిఫిన్ల కోసం కౌంటర్ వద్ద సందడి.',
  },
  {
    id: 'tawa-dosas',
    src: '/gallery/tawa-dosas.jpg',
    width: 1024,
    height: 425,
    featured: true,
    objectPosition: '50% 50%',
    branchId: 'velgatoor',
    branchEn: 'Velgatoor Food Truck',
    branchTe: 'వెల్గటూర్ ఫుడ్ ట్రక్',
    titleEn: 'Five dosas sizzling on the tawa',
    titleTe: 'తవాపై వేడి వేడి ఐదు దోశలు',
    captionEn: 'Dosas topped with chopped onions and masala sizzling side-by-side on the steel griddle.',
    captionTe: 'ఉల్లిపాయలు మరియు మసాలాతో స్టీల్ తవాపై కాలుతున్న దోశలు.',
  },
  {
    id: 'truck-front',
    src: '/gallery/truck-front.jpg',
    width: 768,
    height: 1024,
    objectPosition: '50% 52%',
    branchId: 'velgatoor',
    branchEn: 'Velgatoor Food Truck',
    branchTe: 'వెల్గటూర్ ఫుడ్ ట్రక్',
    titleEn: 'S R Food Court counter & awning',
    titleTe: 'ఎస్ ఆర్ ఫుడ్ కోర్ట్ కౌంటర్',
    captionEn: 'Our blue-and-cream striped food truck with fresh batter cooked to order.',
    captionTe: 'నీలం & క్రీమ్ చారల ఆనింగ్‌తో మా ఫుడ్ ట్రక్ లైవ్ కౌంటర్.',
  },
  {
    id: 'uttapam-tawa',
    src: '/gallery/uttapam-tawa.jpg',
    width: 1024,
    height: 768,
    objectPosition: '50% 50%',
    branchId: 'sr-food-court-2',
    branchEn: 'S R Food Court 2',
    branchTe: 'ఎస్ ఆర్ ఫుడ్ కోర్ట్ 2',
    titleEn: 'Onion uthappa & dosa batch',
    titleTe: 'ఆనియన్ ఊతప్పం & దోశలు',
    captionEn: 'Fresh onion uthappas and crisp dosa spread across the Rajarampalli griddle.',
    captionTe: 'రాజారాంపల్లి సెంటర్‌లో తవాపై తాజా ఉల్లిపాయ ఊతప్పాలు.',
  },
  {
    id: 'poori-plate',
    src: '/gallery/poori-plate.jpg',
    width: 768,
    height: 1024,
    objectPosition: '50% 56%',
    branchId: 'velgatoor',
    branchEn: 'Velgatoor Food Truck',
    branchTe: 'వెల్గటూర్ ఫుడ్ ట్రక్',
    titleEn: 'Golden puffed poori plate',
    titleTe: 'వేడి పూరీ & చట్నీ ప్లేట్',
    captionEn: 'Crisp puffed poori served hot with potato bhaji curry and peanut chutney.',
    captionTe: 'ఆలూ కూర మరియు పల్లీ చట్నీతో వేడి వేడి పొంగిన పూరీ.',
  },
]

export function GallerySection() {
  const { language, t, locations } = useStore()
  const sectionRef = useRef<HTMLElement>(null)
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null)

  useReveal(sectionRef)

  const activeBranch = activePhoto
    ? locations.find((l) => l.id === activePhoto.branchId) ?? locations[0]
    : null

  return (
    <section
      ref={sectionRef}
      id="gallery-section"
      className="border-t border-border bg-background"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <span
              data-reveal
              className={`block text-xs font-semibold uppercase tracking-wider text-terracotta ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.galleryEyebrow}
            </span>
            <TextReveal
              as="h2"
              className={`heading-balance mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.galleryTitle}
            </TextReveal>
            <p
              data-reveal
              className={`copy-pretty mt-1 max-w-[60ch] text-sm font-medium text-muted-foreground ${
                language === 'te' ? 'telugu-text' : ''
              }`}
            >
              {t.gallerySubtitle}
            </p>
          </div>

          <span
            data-reveal
            className={`font-mono text-xs font-semibold tabular-nums text-muted-foreground ${
              language === 'te' ? 'telugu-text font-sans' : ''
            }`}
          >
            {GALLERY_PHOTOS.length} {t.galleryCountLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {GALLERY_PHOTOS.map((photo) => {
            const title = language === 'te' ? photo.titleTe : photo.titleEn
            const caption = language === 'te' ? photo.captionTe : photo.captionEn
            const branch = language === 'te' ? photo.branchTe : photo.branchEn

            return (
              <button
                key={photo.id}
                type="button"
                data-reveal="lift"
                onClick={() => setActivePhoto(photo)}
                className={`group tap-target flex flex-col overflow-hidden rounded-lg border border-border bg-card text-left shadow-[0_1px_2px_rgba(25,22,19,0.04)] transition-[border-color,box-shadow,transform] duration-200 ease-out-expo hover:-translate-y-0.5 hover:border-tawa/60 hover:shadow-md active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  photo.featured
                    ? 'sm:col-span-2 lg:col-span-6'
                    : 'sm:col-span-1 lg:col-span-4'
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden border-b border-border bg-[#EFE7D8] ${
                    photo.featured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={title}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    style={
                      photo.objectPosition
                        ? { objectPosition: photo.objectPosition }
                        : undefined
                    }
                    className="h-full w-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-terracotta">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className={language === 'te' ? 'telugu-text' : ''}>{branch}</span>
                    </div>
                    <h3
                      className={`mt-1 font-display text-base font-bold leading-snug text-foreground ${
                        language === 'te' ? 'telugu-text' : ''
                      }`}
                    >
                      {title}
                    </h3>
                  </div>
                  <p
                    className={`copy-pretty line-clamp-2 text-xs leading-relaxed text-muted-foreground ${
                      language === 'te' ? 'telugu-text' : ''
                    }`}
                  >
                    {caption}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <Dialog open={!!activePhoto} onOpenChange={(open) => !open && setActivePhoto(null)}>
        <DialogContent className="max-w-3xl overflow-hidden p-0">
          {activePhoto && (
            <div className="flex flex-col">
              <div className="flex max-h-[70dvh] items-center justify-center bg-[#191613]">
                <img
                  src={activePhoto.src}
                  alt={language === 'te' ? activePhoto.titleTe : activePhoto.titleEn}
                  className="max-h-[70dvh] w-full object-contain"
                />
              </div>

              <div className="flex flex-col gap-3 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="brass" className={language === 'te' ? 'telugu-text' : ''}>
                      {language === 'te' ? activePhoto.branchTe : activePhoto.branchEn}
                    </Badge>
                  </div>
                  <DialogTitle className={language === 'te' ? 'telugu-text' : ''}>
                    {language === 'te' ? activePhoto.titleTe : activePhoto.titleEn}
                  </DialogTitle>
                  <DialogDescription className={language === 'te' ? 'telugu-text' : ''}>
                    {language === 'te' ? activePhoto.captionTe : activePhoto.captionEn}
                  </DialogDescription>
                </DialogHeader>

                {activeBranch?.mapsUrl && (
                  <Button variant="outline" size="sm" className="shrink-0 gap-1.5" asChild>
                    <a href={activeBranch.mapsUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className={language === 'te' ? 'telugu-text' : ''}>
                        {t.galleryMapsLink}
                      </span>
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
