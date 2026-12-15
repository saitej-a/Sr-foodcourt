import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { Move3d, ShoppingBag } from 'lucide-react'
import { ACCOMPANIMENTS, useStore } from '@/context/StoreContext'
import type { PlateType } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DishGeometry, DishThali, Katori } from '@/components/three/DishModels'
import { SteamParticles } from './SteamParticles'
import { isWebGLAvailable, WebGLErrorBoundary } from './WebGLErrorBoundary'

type ViewerAngle = 'threeQuarter' | 'overhead' | 'close'

const VIEWER_ANGLES: Record<
  ViewerAngle,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  threeQuarter: { pos: [1.75, 1.6, 2.15], target: [-0.02, -0.02, 0] },
  overhead: { pos: [0.02, 2.95, 0.35], target: [0, -0.05, 0] },
  close: { pos: [1.05, 0.85, 1.25], target: [-0.12, -0.02, 0] },
}

function ViewerCameraController({
  angle,
  controlsRef,
}: {
  angle: ViewerAngle
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}) {
  const { camera, invalidate } = useThree()
  const desiredPos = useRef(new THREE.Vector3(...VIEWER_ANGLES.threeQuarter.pos))
  const desiredTarget = useRef(new THREE.Vector3(...VIEWER_ANGLES.threeQuarter.target))
  const animating = useRef(false)

  useEffect(() => {
    const cfg = VIEWER_ANGLES[angle]
    desiredPos.current.set(...cfg.pos)
    desiredTarget.current.set(...cfg.target)
    animating.current = true
    invalidate()
  }, [angle, invalidate])

  useFrame((_, delta) => {
    if (!animating.current) return
    invalidate()
    const step = 1 - Math.exp(-delta * 7)
    camera.position.lerp(desiredPos.current, step)
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step)
      controlsRef.current.update()
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.02) {
      animating.current = false
    }
  })

  return null
}

/** Soft food-studio lighting: warm key, cool fill, area-light reflections. */
function PlateEnvironment() {
  return (
    <Environment resolution={160} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#FFF6E6"
        position={[3, 4.5, 3]}
        rotation={[-0.8, 0.7, 0]}
        scale={[6, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.8}
        color="#DBE8F6"
        position={[-4, 2.5, -2]}
        rotation={[-0.4, -1.9, 0]}
        scale={[5, 4, 1]}
      />
      <Lightformer
        form="ring"
        intensity={1.2}
        color="#FFE1B2"
        position={[0, 5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={3}
      />
    </Environment>
  )
}

export function FoodViewer3D() {
  const { viewerState, openViewer, closeViewer, addToTray, language, t } = useStore()
  const prefersReducedMotion = !!useReducedMotion()
  const [angle, setAngle] = useState<ViewerAngle>('threeQuarter')
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const webglOk = useMemo(() => isWebGLAvailable(), [])
  // Software renderers (headless checks, low-end devices) stall on shadows and
  // high DPI here: the viewer keeps its own render loop while the dialog is up,
  // so drop the expensive passes there the way the hero scene does.
  const [softwareGl, setSoftwareGl] = useState(false)
  const [isCompact, setIsCompact] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse), (max-width: 767px)').matches
  )

  useEffect(() => {
    const query = window.matchMedia('(pointer: coarse), (max-width: 767px)')
    const update = () => setIsCompact(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const lowPower = softwareGl || isCompact

  useEffect(() => {
    setAngle('threeQuarter')
  }, [viewerState?.item.id])

  if (!viewerState) return null

  const { item, plate } = viewerState
  const halfAllowed = item.allowHalfPlate !== false
  const effectivePlate: PlateType = halfAllowed ? plate : 'full'
  const itemName = language === 'te' ? item.nameTe : item.nameEn
  const secondaryName = language === 'en' ? item.nameTe : item.nameEn
  const description = language === 'te' ? item.descriptionTe : item.descriptionEn
  const activePrice = effectivePlate === 'half' ? item.halfPrice : item.fullPrice
  const pairedItems = ACCOMPANIMENTS.filter((acc) => item.pairings?.includes(acc.id))

  return (
    <Dialog open={!!viewerState} onOpenChange={(open) => !open && closeViewer()}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-3xl overflow-y-auto overscroll-contain p-0">
        <div className="grid md:grid-cols-12">
          {/* 3D Banana-Leaf Thali Viewport */}
          <div className="relative h-[290px] border-b border-border bg-[#EFE7D8] sm:h-[360px] md:col-span-7 md:border-b-0 md:border-r">
            {webglOk ? (
              <WebGLErrorBoundary
                fallbackTitle={t.webglUnavailableTitle}
                fallbackBody={t.webglUnavailableBody}
              >
                <Canvas
                  shadows={!lowPower}
                  frameloop={softwareGl ? 'demand' : 'always'}
                  dpr={softwareGl ? 1 : isCompact ? [1, 1.25] : [1, 1.5]}
                  camera={{ position: VIEWER_ANGLES.threeQuarter.pos, fov: 36 }}
                  onCreated={({ gl }) => {
                    try {
                      const ext = gl.getContext().getExtension('WEBGL_debug_renderer_info')
                      if (ext) {
                        const renderer = String(
                          gl.getContext().getParameter(ext.UNMASKED_RENDERER_WEBGL)
                        )
                        if (/swiftshader|llvmpipe|software|angle \(software/i.test(renderer)) {
                          setSoftwareGl(true)
                        }
                      }
                    } catch {
                      /* keep full quality when the renderer cannot be identified */
                    }
                  }}
                  gl={{
                    antialias: true,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.05,
                  }}
                >
                  <color attach="background" args={['#EFE7D8']} />
                  <fog attach="fog" args={['#EFE7D8', 5.5, 10]} />
                  <PlateEnvironment />
                  <hemisphereLight args={['#FFFDF8', '#705D49', 0.6]} />
                  <directionalLight
                    position={[3.5, 5, 3]}
                    intensity={2.2}
                    color="#FFF2DC"
                    castShadow
                    shadow-mapSize={[1024, 1024]}
                    shadow-bias={-0.0004}
                    shadow-normalBias={0.015}
                    shadow-camera-near={0.5}
                    shadow-camera-far={12}
                    shadow-camera-left={-3}
                    shadow-camera-right={3}
                    shadow-camera-top={3}
                    shadow-camera-bottom={-3}
                  />
                  <directionalLight position={[-3, 2, -2]} intensity={0.55} color="#E6EEF6" />
                  <directionalLight position={[0.5, 1.5, 4]} intensity={0.35} color="#FFE7C2" />

                  <Suspense fallback={null}>
                    <group position={[0, -0.05, 0]}>
                      <DishThali />
                      <Katori position={[0.8, -0.17, -0.44]} kind="tomato" />
                      <Katori position={[0.82, -0.17, 0.42]} kind="groundnut" />
                      <DishGeometry preset={item.modelPreset} plate={effectivePlate} />
                      {!prefersReducedMotion && !softwareGl && (
                        <SteamParticles
                          origin={[-0.12, 0.02, 0]}
                          count={18}
                          spread={0.45}
                          height={0.85}
                          speed={0.45}
                          size={0.038}
                        />
                      )}
                    </group>
                    <ContactShadows
                      frames={1}
                      position={[0, -0.27, 0]}
                      opacity={0.32}
                      scale={5}
                      blur={2.2}
                      far={2.2}
                      resolution={lowPower ? 256 : 512}
                      color="#191613"
                    />
                  </Suspense>

                  <ViewerCameraController angle={angle} controlsRef={controlsRef} />

                  <OrbitControls
                    ref={controlsRef}
                    target={VIEWER_ANGLES.threeQuarter.target}
                    enablePan={false}
                    enableDamping
                    dampingFactor={0.07}
                    autoRotate={!prefersReducedMotion && !softwareGl}
                    autoRotateSpeed={0.9}
                    minDistance={1.6}
                    maxDistance={4.2}
                    minPolarAngle={Math.PI / 9}
                    maxPolarAngle={Math.PI / 2 - 0.1}
                  />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-display text-sm font-bold text-foreground">
                  {t.webglUnavailableTitle}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{t.webglUnavailableBody}</p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-card/95 px-2.5 py-1 text-[11px] font-medium text-foreground/85 md:bg-card/90 md:backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>{t.viewerHint}</span>
              </div>

              {webglOk && (
                <div className="pointer-events-auto flex items-center gap-1 rounded-md border border-border bg-card/95 p-1 md:bg-card/90 md:backdrop-blur-sm">
                  {(
                    [
                      ['threeQuarter', t.viewerAngleThreeQuarter],
                      ['overhead', t.viewerAngleOverhead],
                      ['close', t.viewerAngleClose],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAngle(key)}
                      className={`tap-target rounded px-2 py-1 text-[11px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${angle === key
                        ? 'bg-tawa text-cotton'
                        : 'text-foreground/75 hover:bg-secondary hover:text-foreground'
                        } ${language === 'te' ? 'telugu-text' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info & Portion Selector */}
          <div className="flex flex-col justify-between bg-card p-6 md:col-span-5">
            <div className="flex flex-col gap-4">
              <DialogHeader className="pr-8">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                  {t.viewerTitle}
                </span>
                <DialogTitle className={`pt-0.5 text-2xl ${language === 'te' ? 'telugu-text' : ''}`}>
                  {itemName}
                </DialogTitle>
                <DialogDescription className={language === 'en' ? 'telugu-text' : ''}>
                  {secondaryName}
                </DialogDescription>
              </DialogHeader>

              {description && (
                <p
                  className={`copy-pretty text-xs leading-relaxed text-muted-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {description}
                </p>
              )}

              {pairedItems.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-foreground/75">
                    {t.viewerPairedWith}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {pairedItems.map((acc) => (
                      <Badge key={acc.id} variant="brass" className={language === 'te' ? 'telugu-text' : ''}>
                        {language === 'te' ? acc.nameTe : acc.nameEn}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <p className="text-xs font-semibold text-foreground/75">
                  {t.viewerSelectPlate}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!halfAllowed}
                    onClick={() => {
                      if (halfAllowed) openViewer(item, 'half')
                    }}
                    className={`tap-target rounded-md border p-3 text-left transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${!halfAllowed
                      ? 'cursor-not-allowed border-border bg-muted/60 text-muted-foreground opacity-65'
                      : effectivePlate === 'half'
                        ? 'border-tawa bg-tawa text-cotton'
                        : 'border-border bg-background text-foreground hover:border-tawa'
                      }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-1 text-xs font-medium ${effectivePlate === 'half' && halfAllowed
                        ? 'text-cotton/75'
                        : 'text-muted-foreground'
                        } ${language === 'te' ? 'telugu-text' : ''}`}
                    >
                      <span>{t.halfPlate}</span>
                      {!halfAllowed && (
                        <span className="text-[10px] font-semibold uppercase text-terracotta">
                          {t.halfUnavailable}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold tabular-nums">
                      ₹{item.halfPrice}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openViewer(item, 'full')}
                    className={`tap-target rounded-md border p-3 text-left transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${effectivePlate === 'full'
                      ? 'border-tawa bg-tawa text-cotton'
                      : 'border-border bg-background text-foreground hover:border-tawa'
                      }`}
                  >
                    <div
                      className={`text-xs font-medium ${effectivePlate === 'full' ? 'text-cotton/75' : 'text-muted-foreground'
                        } ${language === 'te' ? 'telugu-text' : ''}`}
                    >
                      {t.fullPlate}
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold tabular-nums">
                      ₹{item.fullPrice}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Button
                className="w-full gap-2 font-semibold"
                variant="terracotta"
                size="lg"
                disabled={!item.available}
                onClick={() => {
                  addToTray(item.id, effectivePlate)
                  closeViewer()
                }}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">
                  {item.available ? `${t.addToTray} · ₹${activePrice}` : t.soldOut}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
