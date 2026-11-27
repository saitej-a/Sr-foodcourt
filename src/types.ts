export type Language = 'en' | 'te'

export type PlateType = 'half' | 'full'

export type DishCategory = 'tawa' | 'steamed' | 'fried'

export type DiningMode = 'parcel' | 'dine-in'

export type FoodModelPreset =
  | 'idli'
  | 'vada'
  | 'bonda'
  | 'pesarattu'
  | 'dosa'
  | 'puri'
  | 'uthappa'

export interface MenuItem {
  id: string
  nameEn: string
  nameTe: string
  halfPrice: number
  fullPrice: number
  allowHalfPlate?: boolean
  available: boolean
  modelPreset: FoodModelPreset
  category?: DishCategory
  descriptionEn?: string
  descriptionTe?: string
  pairings?: string[]
}

export interface Accompaniment {
  id: string
  nameEn: string
  nameTe: string
  noteEn: string
  noteTe: string
}

export interface LocationBranch {
  id: string
  nameEn: string
  nameTe: string
  addressEn: string
  addressTe: string
  timingsEn: string
  timingsTe: string
  phone: string
  mapsUrl: string
  active: boolean
  plusCode?: string
  highlightsEn?: string[]
  highlightsTe?: string[]
}

export interface TrayItem {
  itemId: string
  plate: PlateType
  quantity: number
}
