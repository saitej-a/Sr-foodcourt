import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { TRANSLATIONS } from '../translations'
import { DEFAULT_PAIRING_IDS, knownPairingIds, resolveSelectedPairings } from '../lib/pairings'
import type {
  Accompaniment,
  DiningMode,
  DishCategory,
  FoodModelPreset,
  Language,
  LocationBranch,
  MenuItem,
  PlateType,
  TrayItem,
} from '../types'

const STORAGE_KEYS = {
  menu: 'sr_food_court_menu_v3',
  locations: 'sr_food_court_locations_v2',
  tray: 'sr_food_court_tray_v1',
  language: 'sr_food_court_lang_v1',
  pairings: 'sr_food_court_pairings_v1',
}

export const PRIMARY_PHONE = '+91 99499 10017'
export const PRIMARY_WHATSAPP = '919949910017'
export const ADMIN_DEMO_PIN = '1234'

export const ACCOMPANIMENTS: Accompaniment[] = [
  {
    id: 'tomato',
    nameEn: 'Tomato Chutney',
    nameTe: 'టొమాటో చట్నీ',
    noteEn: 'Slow-cooked tomato and onion with red chilli, tamarind, and mustard tempering.',
    noteTe: 'టమాటా, ఉల్లిపాయ, ఎండుమిర్చి, చింతపండు, ఆవాల తాలింపుతో వేడి టొమాటో చట్నీ.',
  },
  {
    id: 'allam',
    nameEn: 'Ginger Allam Pachadi',
    nameTe: 'అల్లం పచ్చడి',
    noteEn: 'Warm ginger pounded with tamarind, red chilli, and jaggery.',
    noteTe: 'చింతపండు, బెల్లం, ఎండుమిర్చితో నూరిన అల్లం పచ్చడి.',
  },
  {
    id: 'groundnut',
    nameEn: 'Roasted Peanut Chutney',
    nameTe: 'పల్లీ చట్నీ',
    noteEn: 'Charred groundnuts, garlic, and red chilli ground coarse on stone.',
    noteTe: 'వేయించిన పల్లీలు, వెల్లుల్లి, ఎండుమిర్చితో రుబ్బిన చట్నీ.',
  },
  {
    id: 'karampodi',
    nameEn: 'Guntur Karampodi & Ghee',
    nameTe: 'గుంటూరు కారప్పొడి & నెయ్యి',
    noteEn: 'Roasted dal & Guntur chilli powder finished with pure cow ghee.',
    noteTe: 'వేయించిన పప్పులు, గుంటూరు మిర్చి పొడి మరియు స్వచ్ఛమైన నెయ్యి.',
  },
  {
    id: 'bhaji',
    nameEn: 'Potato Bhaji Masala',
    nameTe: 'ఆలూ కుర్మా / భాజీ',
    noteEn: 'Turmeric-tempered potato and onion curry made for hot puris.',
    noteTe: 'పసుపు, ఉల్లిపాయ తాలింపుతో చేసిన వేడి ఆలూ కూర.',
  },
]

const PRESET_DEFAULTS: Record<
  FoodModelPreset,
  {
    category: DishCategory
    descriptionEn: string
    descriptionTe: string
    pairings: string[]
  }
> = {
  idli: {
    category: 'steamed',
    descriptionEn:
      'Pillow-soft wet-stone ground rice & urad cakes steamed from 6:00 AM, finished with karampodi and ghee.',
    descriptionTe:
      'ఉదయం 6:00 నుండి ఆవిరిపై ఉడికించిన మృదువైన ఇడ్లీలు, కారప్పొడి మరియు నెయ్యితో.',
    pairings: ['tomato', 'groundnut', 'karampodi'],
  },
  vada: {
    category: 'fried',
    descriptionEn:
      'Hand-aerated black gram rings studded with crushed black pepper, ginger, and curry leaves.',
    descriptionTe:
      'మిరియాలు, అల్లం, కరివేపాకుతో కలిపి క్రిస్పీగా వేయించిన మినప గారెలు.',
    pairings: ['tomato', 'groundnut', 'allam'],
  },
  bonda: {
    category: 'fried',
    descriptionEn:
      'Golden crisp fritters with an airy fermented center flecked with green chilli, ginger, and coconut.',
    descriptionTe:
      'పచ్చిమిర్చి, అల్లం, కొబ్బరి ముక్కలతో లోపల మృదువుగా, బయట కరకరలాడే మైసూర్ బోండా.',
    pairings: ['groundnut', 'allam', 'tomato'],
  },
  pesarattu: {
    category: 'tawa',
    descriptionEn:
      'Whole green moong dal crepe seared crisp on cast iron with chopped shallots, ginger, and cumin.',
    descriptionTe:
      'పెసరపప్పు పిండితో ఉల్లిపాయలు, అల్లం, జీలకర్ర వేసి కాల్చిన క్రిస్పీ పెసరట్టు.',
    pairings: ['allam', 'tomato'],
  },
  dosa: {
    category: 'tawa',
    descriptionEn:
      'Overnight fermented batter ladled onto a seasoned iron tawa for a lacy, golden-crisp ghee finish.',
    descriptionTe:
      'రాత్రంతా పులియబెట్టిన పిండితో తవాపై బంగారు రంగులో కాల్చిన నెయ్యి దోశ.',
    pairings: ['tomato', 'allam', 'karampodi'],
  },
  puri: {
    category: 'fried',
    descriptionEn:
      'Whole-wheat dough rolled with fine semolina for a blistered golden puff, served with potato bhaji.',
    descriptionTe:
      'గోధుమ పిండి, రవ్వతో ఉబ్బిన బంగారు పూరీలు, వేడి ఆలూ కూరతో.',
    pairings: ['bhaji', 'tomato'],
  },
  uthappa: {
    category: 'tawa',
    descriptionEn:
      'Thick, porous savory griddle pancake topped with caramelized onions, green chillies, and coriander.',
    descriptionTe:
      'ఉల్లిపాయ ముక్కలు, పచ్చిమిర్చి, కొత్తిమీరతో మందంగా కాల్చిన రుచికరమైన ఊతప్పం.',
    pairings: ['allam', 'tomato', 'groundnut'],
  },
}

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'idli',
    nameEn: 'Idli',
    nameTe: 'ఇడ్లీ',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'idli',
    ...PRESET_DEFAULTS.idli,
  },
  {
    id: 'vada',
    nameEn: 'Vada',
    nameTe: 'వడ',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'vada',
    ...PRESET_DEFAULTS.vada,
  },
  {
    id: 'bonda',
    nameEn: 'Bonda',
    nameTe: 'బోండా',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'bonda',
    ...PRESET_DEFAULTS.bonda,
  },
  {
    id: 'pesarattu',
    nameEn: 'Pesarattu',
    nameTe: 'పెసరట్టు',
    halfPrice: 45,
    fullPrice: 45,
    allowHalfPlate: false,
    available: true,
    modelPreset: 'pesarattu',
    ...PRESET_DEFAULTS.pesarattu,
  },
  {
    id: 'dosa',
    nameEn: 'Dosa',
    nameTe: 'దోస',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'dosa',
    ...PRESET_DEFAULTS.dosa,
  },
  {
    id: 'puri',
    nameEn: 'Puri',
    nameTe: 'పూరీ',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'puri',
    ...PRESET_DEFAULTS.puri,
  },
  {
    id: 'uthappa',
    nameEn: 'Uthappa',
    nameTe: 'ఊతప్పం',
    halfPrice: 20,
    fullPrice: 40,
    allowHalfPlate: true,
    available: true,
    modelPreset: 'uthappa',
    ...PRESET_DEFAULTS.uthappa,
  },
]

export const DEFAULT_LOCATIONS: LocationBranch[] = [
  {
    id: 'velgatoor',
    nameEn: 'Velgatoor Food Truck',
    nameTe: 'వెల్గటూర్ ఫుడ్ ట్రక్',
    addressEn: 'SH 7, Velgatoor, Telangana 505416',
    addressTe: 'SH 7, వెల్గటూర్, తెలంగాణ 505416',
    timingsEn: '6:00 AM – 2:00 PM (Daily)',
    timingsTe: 'ఉదయం 6:00 – మధ్యాహ్నం 2:00 (ప్రతిరోజూ)',
    phone: '+91 99499 10017',
    mapsUrl: 'https://maps.app.goo.gl/3zuqucbBTANG9Jdy6?g_st=ac',
    active: true,
    plusCode: 'Q53R+RM Velgatoor',
    highlightsEn: ['Dine-in & Quick Parcel', 'Free Highway Parking', 'Morning Fresh Batter'],
    highlightsTe: ['డైన్-ఇన్ & పార్సిల్', 'ఉచిత పార్కింగ్', 'ఉదయం తాజా పిండి'],
  },
  {
    id: 'sr-food-court-2',
    nameEn: 'S R Food Court 2',
    nameTe: 'ఎస్ ఆర్ ఫుడ్ కోర్ట్ 2',
    addressEn: 'SH 7, Rajarampalli, Velgatoor, Telangana 505416',
    addressTe: 'SH 7, రాజారాంపల్లి, వెల్గటూర్, తెలంగాణ 505416',
    timingsEn: '6:00 AM – 2:00 PM (Daily)',
    timingsTe: 'ఉదయం 6:00 – మధ్యాహ్నం 2:00 (ప్రతిరోజూ)',
    phone: '+91 99499 10017',
    mapsUrl: 'https://maps.app.goo.gl/mPUkiybtyKqiMFms9',
    active: true,
    highlightsEn: ['Dine-in & Quick Parcel', 'Rajarampalli · SH 7', 'Morning Fresh Batter'],
    highlightsTe: ['డైన్-ఇన్ & పార్సిల్', 'రాజారాంపల్లి · SH 7', 'ఉదయం తాజా పిండి'],
  },
]

const ACCOMPANIMENT_IDS = ACCOMPANIMENTS.map((accompaniment) => accompaniment.id)

function knownPairings(ids: string[]) {
  return knownPairingIds(ids, ACCOMPANIMENT_IDS)
}

function hydrateMenuItem(item: MenuItem): MenuItem {
  const presetInfo = PRESET_DEFAULTS[item.modelPreset] ?? PRESET_DEFAULTS.dosa
  const storedPairings = knownPairings(item.pairings ?? presetInfo.pairings)
  return {
    ...item,
    allowHalfPlate: item.allowHalfPlate ?? item.id !== 'pesarattu',
    category: item.category ?? presetInfo.category,
    descriptionEn: item.descriptionEn ?? presetInfo.descriptionEn,
    descriptionTe: item.descriptionTe ?? presetInfo.descriptionTe,
    pairings: storedPairings.length > 0 ? storedPairings : presetInfo.pairings,
  }
}

function hydrateLocation(loc: LocationBranch): LocationBranch {
  const defaults = DEFAULT_LOCATIONS.find((d) => d.id === loc.id)
  return {
    ...loc,
    plusCode: loc.plusCode ?? defaults?.plusCode,
    highlightsEn: loc.highlightsEn ?? defaults?.highlightsEn,
    highlightsTe: loc.highlightsTe ?? defaults?.highlightsTe,
  }
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

interface StoreContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: (typeof TRANSLATIONS)['en'] | (typeof TRANSLATIONS)['te']
  menuItems: MenuItem[]
  locations: LocationBranch[]
  tray: TrayItem[]
  selectedPairings: string[]
  diningMode: DiningMode
  setDiningMode: (mode: DiningMode) => void
  orderNote: string
  setOrderNote: (note: string) => void
  trayCount: number
  trayTotal: number
  trayOpen: boolean
  setTrayOpen: (open: boolean) => void
  viewerState: { item: MenuItem; plate: PlateType } | null
  openViewer: (item: MenuItem, plate?: PlateType) => void
  closeViewer: () => void
  adminOpen: boolean
  setAdminOpen: (open: boolean) => void
  addToTray: (itemId: string, plate: PlateType) => void
  updateTrayQuantity: (itemId: string, plate: PlateType, delta: number) => void
  removeFromTray: (itemId: string, plate: PlateType) => void
  clearTray: () => void
  togglePairing: (pairingId: string) => void
  clearPairings: () => void
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void
  updateMenuItem: (item: MenuItem) => void
  deleteMenuItem: (id: string) => void
  toggleMenuAvailability: (id: string) => void
  addLocation: (loc: Omit<LocationBranch, 'id'>) => void
  updateLocation: (loc: LocationBranch) => void
  deleteLocation: (id: string) => void
  toggleLocationActive: (id: string) => void
  resetDefaults: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    readStorage<Language>(STORAGE_KEYS.language, 'en')
  )
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    readStorage<MenuItem[]>(STORAGE_KEYS.menu, DEFAULT_MENU_ITEMS).map(hydrateMenuItem)
  )
  const [locations, setLocations] = useState<LocationBranch[]>(() =>
    readStorage<LocationBranch[]>(STORAGE_KEYS.locations, DEFAULT_LOCATIONS).map(hydrateLocation)
  )
  const [tray, setTray] = useState<TrayItem[]>(() =>
    readStorage<TrayItem[]>(STORAGE_KEYS.tray, [])
  )
  const [selectedPairings, setSelectedPairings] = useState<string[]>(() =>
    resolveSelectedPairings(
      readStorage<string[] | null>(STORAGE_KEYS.pairings, null),
      ACCOMPANIMENT_IDS
    )
  )
  const [diningMode, setDiningMode] = useState<DiningMode>('parcel')
  const [orderNote, setOrderNote] = useState('')

  const [trayOpen, setTrayOpen] = useState(false)
  const [viewerState, setViewerState] = useState<{ item: MenuItem; plate: PlateType } | null>(null)
  const [adminOpen, setAdminOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.location.pathname === '/admin' || window.location.hash === '#/admin'
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language))
    } catch {}
    document.documentElement.lang = language === 'te' ? 'te' : 'en'
  }, [language])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menuItems))
    } catch {}
  }, [menuItems])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.locations, JSON.stringify(locations))
    } catch {}
  }, [locations])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tray, JSON.stringify(tray))
    } catch {}
  }, [tray])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pairings, JSON.stringify(selectedPairings))
    } catch {}
  }, [selectedPairings])

  useEffect(() => {
    const syncAdminFromUrl = () => {
      if (window.location.pathname === '/admin' || window.location.hash === '#/admin') {
        setAdminOpen(true)
      }
    }
    window.addEventListener('popstate', syncAdminFromUrl)
    window.addEventListener('hashchange', syncAdminFromUrl)
    return () => {
      window.removeEventListener('popstate', syncAdminFromUrl)
      window.removeEventListener('hashchange', syncAdminFromUrl)
    }
  }, [])

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'te' : 'en'))

  const addToTray = (itemId: string, plate: PlateType) => {
    const targetItem = menuItems.find((m) => m.id === itemId)
    const effectivePlate: PlateType = targetItem?.allowHalfPlate === false ? 'full' : plate
    setTray((prev) => {
      const existing = prev.find(
        (entry) => entry.itemId === itemId && entry.plate === effectivePlate
      )
      if (existing) {
        return prev.map((entry) =>
          entry.itemId === itemId && entry.plate === effectivePlate
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        )
      }
      return [...prev, { itemId, plate: effectivePlate, quantity: 1 }]
    })
  }

  const updateTrayQuantity = (itemId: string, plate: PlateType, delta: number) => {
    setTray((prev) =>
      prev
        .map((entry) =>
          entry.itemId === itemId && entry.plate === plate
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    )
  }

  const removeFromTray = (itemId: string, plate: PlateType) => {
    setTray((prev) => prev.filter((entry) => !(entry.itemId === itemId && entry.plate === plate)))
  }

  const clearTray = () => setTray([])

  const togglePairing = (pairingId: string) => {
    setSelectedPairings((prev) =>
      prev.includes(pairingId) ? prev.filter((id) => id !== pairingId) : [...prev, pairingId]
    )
  }

  const clearPairings = () => setSelectedPairings([])

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const id = `dish-${Date.now()}`
    setMenuItems((prev) => [...prev, hydrateMenuItem({ ...item, id })])
  }

  const updateMenuItem = (updated: MenuItem) => {
    const hydrated = hydrateMenuItem(updated)
    setMenuItems((prev) => prev.map((item) => (item.id === hydrated.id ? hydrated : item)))
  }

  const deleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id))
    setTray((prev) => prev.filter((entry) => entry.itemId !== id))
  }

  const toggleMenuAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, available: !item.available } : item))
    )
  }

  const addLocation = (loc: Omit<LocationBranch, 'id'>) => {
    const id = `loc-${Date.now()}`
    setLocations((prev) => [...prev, { ...loc, id }])
  }

  const updateLocation = (updated: LocationBranch) => {
    setLocations((prev) => prev.map((loc) => (loc.id === updated.id ? updated : loc)))
  }

  const deleteLocation = (id: string) => {
    setLocations((prev) => prev.filter((loc) => loc.id !== id))
  }

  const toggleLocationActive = (id: string) => {
    setLocations((prev) =>
      prev.map((loc) => (loc.id === id ? { ...loc, active: !loc.active } : loc))
    )
  }

  const resetDefaults = () => {
    setMenuItems(DEFAULT_MENU_ITEMS)
    setLocations(DEFAULT_LOCATIONS)
    setTray([])
    setSelectedPairings([...DEFAULT_PAIRING_IDS])
    setOrderNote('')
  }

  const openViewer = (item: MenuItem, plate: PlateType = 'full') => {
    setViewerState({ item, plate })
  }

  const closeViewer = () => setViewerState(null)

  const { trayCount, trayTotal } = useMemo(() => {
    return tray.reduce(
      (acc, entry) => {
        const menu = menuItems.find((m) => m.id === entry.itemId)
        if (!menu) return acc
        const price = entry.plate === 'half' ? menu.halfPrice : menu.fullPrice
        return {
          trayCount: acc.trayCount + entry.quantity,
          trayTotal: acc.trayTotal + price * entry.quantity,
        }
      },
      { trayCount: 0, trayTotal: 0 }
    )
  }, [tray, menuItems])

  const handleSetAdminOpen = (open: boolean) => {
    setAdminOpen(open)
    if (!open && (window.location.pathname === '/admin' || window.location.hash === '#/admin')) {
      window.history.replaceState(null, '', '/')
    } else if (open && window.location.pathname !== '/admin') {
      window.history.replaceState(null, '', '#/admin')
    }
  }

  const value: StoreContextValue = {
    language,
    setLanguage,
    toggleLanguage,
    t: TRANSLATIONS[language],
    menuItems,
    locations,
    tray,
    selectedPairings,
    diningMode,
    setDiningMode,
    orderNote,
    setOrderNote,
    trayCount,
    trayTotal,
    trayOpen,
    setTrayOpen,
    viewerState,
    openViewer,
    closeViewer,
    adminOpen,
    setAdminOpen: handleSetAdminOpen,
    addToTray,
    updateTrayQuantity,
    removeFromTray,
    clearTray,
    togglePairing,
    clearPairings,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuAvailability,
    addLocation,
    updateLocation,
    deleteLocation,
    toggleLocationActive,
    resetDefaults,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}
