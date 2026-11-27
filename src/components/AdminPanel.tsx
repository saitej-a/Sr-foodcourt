import { useEffect, useState } from 'react'
import { Lock, Pencil, Plus, RotateCcw, Trash2, Unlock } from 'lucide-react'
import { ADMIN_DEMO_PIN, useStore } from '@/context/StoreContext'
import { CATEGORY_LABELS, PRESET_LABELS } from '@/translations'
import type { DishCategory, FoodModelPreset, LocationBranch, MenuItem } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'

const PRESET_OPTIONS: FoodModelPreset[] = [
  'idli',
  'vada',
  'bonda',
  'pesarattu',
  'dosa',
  'puri',
  'uthappa',
]

const CATEGORY_OPTIONS: DishCategory[] = ['tawa', 'steamed', 'fried']

const EMPTY_DISH: Omit<MenuItem, 'id'> = {
  nameEn: '',
  nameTe: '',
  descriptionEn: '',
  descriptionTe: '',
  category: 'tawa',
  halfPrice: 20,
  fullPrice: 40,
  allowHalfPlate: true,
  available: true,
  modelPreset: 'dosa',
}

const EMPTY_BRANCH: Omit<LocationBranch, 'id'> = {
  nameEn: '',
  nameTe: '',
  addressEn: '',
  addressTe: '',
  timingsEn: '6:00 AM – 2:00 PM (Daily)',
  timingsTe: 'ఉదయం 6:00 – మధ్యాహ్నం 2:00 (ప్రతిరోజూ)',
  phone: '+91 99499 10017',
  mapsUrl: '',
  active: true,
}

export function AdminPanel() {
  const {
    adminOpen,
    setAdminOpen,
    language,
    t,
    menuItems,
    locations,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuAvailability,
    addLocation,
    updateLocation,
    deleteLocation,
    toggleLocationActive,
    resetDefaults,
  } = useStore()

  const [unlocked, setUnlocked] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const [editingDishId, setEditingDishId] = useState<string | null>(null)
  const [dishForm, setDishForm] = useState<Omit<MenuItem, 'id'>>(EMPTY_DISH)

  const [editingBranchId, setEditingBranchId] = useState<string | null>(null)
  const [branchForm, setBranchForm] = useState<Omit<LocationBranch, 'id'>>(EMPTY_BRANCH)

  useEffect(() => {
    if (!statusMessage) return
    const timer = window.setTimeout(() => setStatusMessage(''), 2500)
    return () => window.clearTimeout(timer)
  }, [statusMessage])

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    if (pinInput.trim() === ADMIN_DEMO_PIN) {
      setUnlocked(true)
      setPinError(false)
      setPinInput('')
    } else {
      setPinError(true)
    }
  }

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!dishForm.nameEn.trim() || !dishForm.nameTe.trim()) return

    if (editingDishId) {
      updateMenuItem({ id: editingDishId, ...dishForm })
      setEditingDishId(null)
    } else {
      addMenuItem(dishForm)
    }
    setDishForm(EMPTY_DISH)
    setStatusMessage(t.adminSavedStatus)
  }

  const startEditDish = (item: MenuItem) => {
    setEditingDishId(item.id)
    setDishForm({
      nameEn: item.nameEn,
      nameTe: item.nameTe,
      descriptionEn: item.descriptionEn ?? '',
      descriptionTe: item.descriptionTe ?? '',
      category: item.category ?? 'tawa',
      halfPrice: item.halfPrice,
      fullPrice: item.fullPrice,
      allowHalfPlate: item.allowHalfPlate ?? true,
      available: item.available,
      modelPreset: item.modelPreset,
    })
  }

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!branchForm.nameEn.trim() || !branchForm.addressEn.trim()) return

    const normalized: Omit<LocationBranch, 'id'> = {
      ...branchForm,
      nameTe: branchForm.nameTe.trim() || branchForm.nameEn.trim(),
      addressTe: branchForm.addressTe.trim() || branchForm.addressEn.trim(),
      timingsTe: branchForm.timingsTe.trim() || branchForm.timingsEn.trim(),
    }

    if (editingBranchId) {
      updateLocation({ id: editingBranchId, ...normalized })
      setEditingBranchId(null)
    } else {
      addLocation(normalized)
    }
    setBranchForm(EMPTY_BRANCH)
    setStatusMessage(t.adminSavedStatus)
  }

  const startEditBranch = (loc: LocationBranch) => {
    setEditingBranchId(loc.id)
    setBranchForm({
      nameEn: loc.nameEn,
      nameTe: loc.nameTe,
      addressEn: loc.addressEn,
      addressTe: loc.addressTe,
      timingsEn: loc.timingsEn,
      timingsTe: loc.timingsTe,
      phone: loc.phone,
      mapsUrl: loc.mapsUrl,
      active: loc.active,
    })
  }

  return (
    <Dialog open={adminOpen} onOpenChange={setAdminOpen}>
      <DialogContent className="max-h-[90dvh] max-w-4xl overflow-y-auto">
        <DialogHeader className="border-b border-border pb-3 pr-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <DialogTitle className={language === 'te' ? 'telugu-text' : ''}>
                {t.adminTitle}
              </DialogTitle>
              <DialogDescription className={language === 'te' ? 'telugu-text' : ''}>
                {t.adminSubtitle}
              </DialogDescription>
            </div>

            {unlocked && (
              <div className="flex flex-wrap items-center gap-2">
                {statusMessage && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="rounded bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf"
                  >
                    {statusMessage}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    resetDefaults()
                    setStatusMessage(t.adminSavedStatus)
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.adminReset}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setUnlocked(false)}
                  className="gap-1.5"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.adminLock}</span>
                </Button>
              </div>
            )}
          </div>
        </DialogHeader>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="mx-auto my-6 flex w-full max-w-xs flex-col gap-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex size-11 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <label htmlFor="admin-pin-input" className="text-sm font-bold text-foreground">
                {t.adminPinPrompt}
              </label>
            </div>

            <Input
              id="admin-pin-input"
              name="adminPin"
              type="password"
              autoComplete="current-password"
              inputMode="numeric"
              maxLength={8}
              placeholder={t.adminPinPlaceholder}
              value={pinInput}
              aria-invalid={pinError}
              aria-describedby={pinError ? 'admin-pin-error' : undefined}
              onChange={(e) => {
                setPinInput(e.target.value)
                setPinError(false)
              }}
              autoFocus
            />

            {pinError && (
              <p
                id="admin-pin-error"
                role="alert"
                className="text-center text-xs font-semibold text-terracotta"
              >
                {t.adminInvalidPin}
              </p>
            )}

            <Button type="submit" variant="terracotta" className="w-full gap-2 font-semibold">
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span>{t.adminUnlock}</span>
            </Button>
          </form>
        ) : (
          <Tabs defaultValue="menu" className="pt-1">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="menu">{t.adminTabMenu}</TabsTrigger>
              <TabsTrigger value="locations">{t.adminTabLocations}</TabsTrigger>
            </TabsList>

            {/* Menu Management Tab */}
            <TabsContent value="menu" className="flex flex-col gap-4">
              <form
                onSubmit={handleSaveDish}
                className="grid gap-3 rounded-lg border border-border bg-secondary/40 p-4 sm:grid-cols-2 lg:grid-cols-6"
              >
                <div className="lg:col-span-2">
                  <label
                    htmlFor="dish-name-en"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminNameEn}
                  </label>
                  <Input
                    id="dish-name-en"
                    required
                    placeholder="Masala Dosa"
                    value={dishForm.nameEn}
                    onChange={(e) => setDishForm((f) => ({ ...f, nameEn: e.target.value }))}
                  />
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="dish-name-te"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminNameTe}
                  </label>
                  <Input
                    id="dish-name-te"
                    required
                    placeholder="మసాలా దోస"
                    value={dishForm.nameTe}
                    onChange={(e) => setDishForm((f) => ({ ...f, nameTe: e.target.value }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="dish-half-price"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminHalfPrice}
                  </label>
                  <Input
                    id="dish-half-price"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    required
                    value={dishForm.halfPrice}
                    onChange={(e) =>
                      setDishForm((f) => ({ ...f, halfPrice: Number(e.target.value) || 0 }))
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="dish-full-price"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminFullPrice}
                  </label>
                  <Input
                    id="dish-full-price"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    required
                    value={dishForm.fullPrice}
                    onChange={(e) =>
                      setDishForm((f) => ({ ...f, fullPrice: Number(e.target.value) || 0 }))
                    }
                  />
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="dish-desc-en"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminDescEn}
                  </label>
                  <Input
                    id="dish-desc-en"
                    placeholder="Crispy ghee-roasted tawa dosa..."
                    value={dishForm.descriptionEn ?? ''}
                    onChange={(e) => setDishForm((f) => ({ ...f, descriptionEn: e.target.value }))}
                  />
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="dish-desc-te"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminDescTe}
                  </label>
                  <Input
                    id="dish-desc-te"
                    placeholder="నెయ్యితో కాల్చిన క్రిస్పీ దోశ..."
                    value={dishForm.descriptionTe ?? ''}
                    onChange={(e) => setDishForm((f) => ({ ...f, descriptionTe: e.target.value }))}
                  />
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="dish-category"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminCategory}
                  </label>
                  <select
                    id="dish-category"
                    value={dishForm.category ?? 'tawa'}
                    onChange={(e) =>
                      setDishForm((f) => ({
                        ...f,
                        category: e.target.value as DishCategory,
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-base text-foreground focus-visible:border-tawa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[language][cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="dish-preset"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminPreset}
                  </label>
                  <select
                    id="dish-preset"
                    value={dishForm.modelPreset}
                    onChange={(e) =>
                      setDishForm((f) => ({
                        ...f,
                        modelPreset: e.target.value as FoodModelPreset,
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-base text-foreground focus-visible:border-tawa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                  >
                    {PRESET_OPTIONS.map((preset) => (
                      <option key={preset} value={preset}>
                        {PRESET_LABELS[language][preset]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end justify-between gap-3 sm:col-span-2 lg:col-span-2">
                  <label className="tap-target flex h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <Switch
                      checked={dishForm.available}
                      onCheckedChange={(checked) =>
                        setDishForm((f) => ({ ...f, available: checked }))
                      }
                    />
                    <span>{t.adminAvailable}</span>
                  </label>

                  <div className="flex items-center gap-2">
                    {editingDishId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingDishId(null)
                          setDishForm(EMPTY_DISH)
                        }}
                      >
                        {t.adminCancelEdit}
                      </Button>
                    )}
                    <Button type="submit" variant="terracotta" className="gap-1.5">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{editingDishId ? t.adminUpdateDish : t.adminAddDish}</span>
                    </Button>
                  </div>
                </div>
              </form>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.adminNameEn}</TableHead>
                    <TableHead>{t.halfPlate}</TableHead>
                    <TableHead>{t.fullPlate}</TableHead>
                    <TableHead>{t.adminPreset}</TableHead>
                    <TableHead>{t.adminAvailable}</TableHead>
                    <TableHead className="text-right">{t.adminActions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-bold text-foreground">{item.nameEn}</div>
                        <div className="telugu-text text-xs text-muted-foreground">
                          {item.nameTe}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-semibold tabular-nums">
                        ₹{item.halfPrice}
                      </TableCell>
                      <TableCell className="font-mono font-semibold tabular-nums">
                        ₹{item.fullPrice}
                      </TableCell>
                      <TableCell>
                        <Badge variant="crispy">{PRESET_LABELS[language][item.modelPreset]}</Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          aria-label={`Toggle ${item.nameEn} availability`}
                          checked={item.available}
                          onCheckedChange={() => toggleMenuAvailability(item.id)}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => startEditDish(item)}
                            aria-label={`${t.adminEdit} ${item.nameEn}`}
                            title={t.adminEdit}
                          >
                            <Pencil className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMenuItem(item.id)}
                            aria-label={`${t.adminDelete} ${item.nameEn}`}
                            title={t.adminDelete}
                          >
                            <Trash2
                              className="h-4 w-4 text-muted-foreground hover:text-terracotta"
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            {/* Locations Management Tab */}
            <TabsContent value="locations" className="flex flex-col gap-4">
              <form
                onSubmit={handleSaveBranch}
                className="grid gap-3 rounded-lg border border-border bg-secondary/40 p-4 sm:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="branch-name-en"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminBranchEn}
                  </label>
                  <Input
                    id="branch-name-en"
                    required
                    placeholder="Jagtial Highway Stop"
                    value={branchForm.nameEn}
                    onChange={(e) => setBranchForm((f) => ({ ...f, nameEn: e.target.value }))}
                  />
                </div>
                <div>
                  <label
                    htmlFor="branch-name-te"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminBranchTe}
                  </label>
                  <Input
                    id="branch-name-te"
                    placeholder="జగిత్యాల హైవే స్టాప్"
                    value={branchForm.nameTe}
                    onChange={(e) => setBranchForm((f) => ({ ...f, nameTe: e.target.value }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="branch-address-en"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminAddressEn}
                  </label>
                  <Input
                    id="branch-address-en"
                    required
                    placeholder="Main Road, Telangana"
                    value={branchForm.addressEn}
                    onChange={(e) => setBranchForm((f) => ({ ...f, addressEn: e.target.value }))}
                  />
                </div>
                <div>
                  <label
                    htmlFor="branch-address-te"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminAddressTe}
                  </label>
                  <Input
                    id="branch-address-te"
                    placeholder="మెయిన్ రోడ్, తెలంగాణ"
                    value={branchForm.addressTe}
                    onChange={(e) => setBranchForm((f) => ({ ...f, addressTe: e.target.value }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="branch-timings-en"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminTimingsEn}
                  </label>
                  <Input
                    id="branch-timings-en"
                    required
                    value={branchForm.timingsEn}
                    onChange={(e) => setBranchForm((f) => ({ ...f, timingsEn: e.target.value }))}
                  />
                </div>
                <div>
                  <label
                    htmlFor="branch-timings-te"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminTimingsTe}
                  </label>
                  <Input
                    id="branch-timings-te"
                    value={branchForm.timingsTe}
                    onChange={(e) => setBranchForm((f) => ({ ...f, timingsTe: e.target.value }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="branch-phone"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminPhone}
                  </label>
                  <Input
                    id="branch-phone"
                    type="tel"
                    required
                    value={branchForm.phone}
                    onChange={(e) => setBranchForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label
                    htmlFor="branch-maps"
                    className="mb-1 block text-xs font-semibold text-muted-foreground"
                  >
                    {t.adminMapsUrl}
                  </label>
                  <Input
                    id="branch-maps"
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={branchForm.mapsUrl}
                    onChange={(e) => setBranchForm((f) => ({ ...f, mapsUrl: e.target.value }))}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                  <label className="tap-target flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                    <Switch
                      checked={branchForm.active}
                      onCheckedChange={(checked) =>
                        setBranchForm((f) => ({ ...f, active: checked }))
                      }
                    />
                    <span>
                      {t.adminActiveToggle}:{' '}
                      {branchForm.active ? t.statusActive : t.statusComingSoon}
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    {editingBranchId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingBranchId(null)
                          setBranchForm(EMPTY_BRANCH)
                        }}
                      >
                        {t.adminCancelEdit}
                      </Button>
                    )}
                    <Button type="submit" variant="terracotta" className="gap-1.5">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>{editingBranchId ? t.adminUpdateBranch : t.adminAddBranch}</span>
                    </Button>
                  </div>
                </div>
              </form>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.adminBranchEn}</TableHead>
                    <TableHead>{t.adminAddressEn}</TableHead>
                    <TableHead>{t.adminPhone}</TableHead>
                    <TableHead>{t.adminActiveToggle}</TableHead>
                    <TableHead className="text-right">{t.adminActions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {locations.map((loc) => (
                    <TableRow key={loc.id}>
                      <TableCell>
                        <div className="font-bold text-foreground">{loc.nameEn}</div>
                        <div className="telugu-text text-xs text-muted-foreground">
                          {loc.nameTe}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate text-xs text-muted-foreground">
                        {loc.addressEn}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs font-semibold">
                        {loc.phone}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            aria-label={`Toggle ${loc.nameEn} active status`}
                            checked={loc.active}
                            onCheckedChange={() => toggleLocationActive(loc.id)}
                          />
                          <Badge variant={loc.active ? 'leaf' : 'brass'}>
                            {loc.active ? t.statusActive : t.statusComingSoon}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => startEditBranch(loc)}
                            aria-label={`${t.adminEdit} ${loc.nameEn}`}
                            title={t.adminEdit}
                          >
                            <Pencil className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteLocation(loc.id)}
                            aria-label={`${t.adminDelete} ${loc.nameEn}`}
                            title={t.adminDelete}
                          >
                            <Trash2
                              className="h-4 w-4 text-muted-foreground hover:text-terracotta"
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  )
}
