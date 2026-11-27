import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { Move3d, ShoppingBag } from 'lucide-react'
import { ACCOMPANIMENTS, useStore } from '@/context/StoreContext'
import type { FoodModelPreset, PlateType } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SteamParticles } from './SteamParticles'
import { isWebGLAvailable, WebGLErrorBoundary } from './WebGLErrorBoundary'

type ViewerAngle = 'threeQuarter' | 'overhead' | 'close'

const VIEWER_ANGLES: Record<
  ViewerAngle,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  threeQuarter: { pos: [1.9, 1.65, 2.25], target: [0, 0, 0] },
  overhead: { pos: [0.05, 3.1, 0.45], target: [0, 0, 0] },
  close: { pos: [1.15, 0.95, 1.35], target: [-0.15, 0.02, 0] },
}

function BrassBananaLeafThali() {
  const plateGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.22, 0),
      new THREE.Vector2(1.38, 0.14),
      new THREE.Vector2(1.44, 0.16),
      new THREE.Vector2(1.41, 0.12),
      new THREE.Vector2(1.24, 0.03),
      new THREE.Vector2(0, 0.03),
    ]
    return new THREE.LatheGeometry(pts, 48)
  }, [])

  return (
    <group position={[0, -0.22, 0]}>
      {/* Brass-Rimmed Stainless Thali */}
      <mesh geometry={plateGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#D5A64A" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Fresh Banana Leaf Liner */}
      <mesh position={[-0.03, 0.045, 0.02]} rotation={[-Math.PI / 2, 0, 0.15]} receiveShadow>
        <circleGeometry args={[1.15, 48]} />
        <meshStandardMaterial color="#2E5D36" roughness={0.72} metalness={0.04} />
      </mesh>
      {/* Leaf Midrib Vein */}
      <mesh position={[-0.03, 0.052, 0.02]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[2.22, 0.01, 0.024]} />
        <meshStandardMaterial color="#508C56" roughness={0.65} />
      </mesh>

      {/* Katori Cup 1 — Fresh Coconut Chutney with Mustard & Curry Leaf Tempering */}
      <group position={[0.74, 0.12, -0.45]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.19, 0.16, 24]} />
          <meshStandardMaterial color="#E2DDD2" roughness={0.24} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.04, 24]} />
          <meshStandardMaterial
            color="#FFFDF7"
            emissive="#FAF4E4"
            emissiveIntensity={0.14}
            roughness={0.65}
          />
        </mesh>
        <mesh position={[0.04, 0.088, -0.02]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#1F1B16" roughness={0.8} />
        </mesh>
        <mesh position={[-0.05, 0.088, 0.04]}>
          <boxGeometry args={[0.04, 0.008, 0.022]} />
          <meshStandardMaterial color="#3A6E3D" roughness={0.75} />
        </mesh>
      </group>

      {/* Katori Cup 2 — Hot Drumstick Sambar / Allam Pachadi */}
      <group position={[0.76, 0.12, 0.34]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.19, 0.16, 24]} />
          <meshStandardMaterial color="#E2DDD2" roughness={0.24} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.04, 24]} />
          <meshStandardMaterial
            color="#CA5222"
            emissive="#8F2E12"
            emissiveIntensity={0.12}
            roughness={0.42}
            metalness={0.05}
          />
        </mesh>
      </group>
    </group>
  )
}

function DishGeometry({ preset, plate }: { preset: FoodModelPreset; plate: PlateType }) {
  const isFull = plate === 'full'

  switch (preset) {
    case 'idli': {
      const coords: [number, number, number][] = isFull
        ? [
          [-0.45, -0.05, -0.28],
          [-0.45, -0.05, 0.28],
          [0.08, -0.05, -0.25],
          [0.08, -0.05, 0.28],
        ]
        : [
          [-0.3, -0.05, -0.15],
          [0.14, -0.05, 0.18],
        ]
      return (
        <group>
          {coords.map((pos, i) => (
            <group key={i} position={pos}>
              {/* Steamed Soft Ivory Idli */}
              <mesh scale={[1, 0.56, 1]} castShadow receiveShadow>
                <sphereGeometry args={[0.27, 24, 18]} />
                <meshStandardMaterial color="#F9F4E8" roughness={0.86} />
              </mesh>
              {/* Guntur Karampodi & Melted Ghee Cap */}
              <mesh position={[0, 0.132, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.095, 16]} />
                <meshStandardMaterial color="#B1371E" roughness={0.68} />
              </mesh>
            </group>
          ))}
        </group>
      )
    }

    case 'vada': {
      const coords: [number, number, number][] = isFull
        ? [
          [-0.46, -0.08, -0.28],
          [-0.42, -0.08, 0.3],
          [0.08, -0.08, -0.26],
          [0.1, -0.08, 0.32],
        ]
        : [
          [-0.32, -0.08, -0.12],
          [0.12, -0.08, 0.18],
        ]
      return (
        <group>
          {coords.map((pos, i) => (
            <group
              key={i}
              position={pos}
              rotation={[Math.PI / 2 - 0.12 * (i % 2), 0, i * 0.6]}
            >
              <mesh castShadow receiveShadow>
                <torusGeometry args={[0.2, 0.095, 16, 28]} />
                <meshStandardMaterial color="#C8721D" roughness={0.54} metalness={0.04} />
              </mesh>
              {/* Crushed Pepper & Curry Leaf Flecks */}
              <mesh position={[0.19, 0.02, 0.08]}>
                <sphereGeometry args={[0.016, 8, 8]} />
                <meshStandardMaterial color="#231D18" roughness={0.8} />
              </mesh>
              <mesh position={[-0.17, -0.05, 0.08]}>
                <boxGeometry args={[0.03, 0.015, 0.02]} />
                <meshStandardMaterial color="#3B6B38" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      )
    }

    case 'bonda': {
      const coords: [number, number, number][] = isFull
        ? [
          [-0.46, -0.02, -0.24],
          [-0.44, -0.02, 0.28],
          [-0.04, -0.02, 0.02],
          [0.18, -0.02, -0.34],
          [0.18, -0.02, 0.36],
        ]
        : [
          [-0.38, -0.02, -0.16],
          [-0.24, -0.02, 0.26],
          [0.1, -0.02, 0.04],
        ]
      return (
        <group>
          {coords.map((pos, i) => (
            <mesh key={i} position={pos} scale={[1.05, 0.92, 1]} castShadow receiveShadow>
              <sphereGeometry args={[0.19, 20, 16]} />
              <meshStandardMaterial color="#B8601A" roughness={0.56} metalness={0.04} />
            </mesh>
          ))}
        </group>
      )
    }

    case 'pesarattu': {
      const count = isFull ? 2 : 1
      return (
        <group>
          {Array.from({ length: count }).map((_, i) => (
            <group
              key={i}
              position={[-0.22 + i * 0.15, -0.12 + i * 0.08, -0.1 + i * 0.24]}
              rotation={[0, -0.35 + i * 0.25, 0]}
            >
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.16, 0.2, 1.08, 22, 1, false, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#6F8C3D"
                  roughness={0.52}
                  metalness={0.05}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0.01, 0.12]} rotation={[0, 0, Math.PI / 2]}>
                <boxGeometry args={[0.04, 1.05, 0.16]} />
                <meshStandardMaterial color="#9E4B3E" roughness={0.65} />
              </mesh>
            </group>
          ))}
        </group>
      )
    }

    case 'dosa': {
      const cones: { pos: [number, number, number]; rot: [number, number, number]; len: number }[] =
        isFull
          ? [
            { pos: [-0.24, 0.06, -0.14], rot: [0.18, 0.3, Math.PI / 2.25], len: 1.25 },
            { pos: [-0.14, 0.16, 0.22], rot: [-0.12, -0.25, Math.PI / 2.35], len: 1.12 },
          ]
          : [{ pos: [-0.2, 0.08, 0.04], rot: [0.12, 0.25, Math.PI / 2.25], len: 1.15 }]
      return (
        <group>
          {cones.map((c, i) => (
            <mesh key={i} position={c.pos} rotation={c.rot} castShadow receiveShadow>
              <coneGeometry args={[0.24, c.len, 28, 1, true]} />
              <meshStandardMaterial
                color="#D98B26"
                roughness={0.34}
                metalness={0.08}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )
    }

    case 'puri': {
      const coords: [number, number, number][] = isFull
        ? [
          [-0.42, -0.02, -0.24],
          [-0.28, 0.04, 0.26],
          [0.08, 0.02, -0.04],
        ]
        : [
          [-0.36, -0.02, -0.12],
          [0.02, 0.02, 0.16],
        ]
      return (
        <group>
          {coords.map((pos, i) => (
            <mesh
              key={i}
              position={pos}
              scale={[1.18, 0.62, 1.05]}
              rotation={[0.08 * i, i * 0.7, 0]}
              castShadow
              receiveShadow
            >
              <sphereGeometry args={[0.29, 24, 18]} />
              <meshStandardMaterial color="#E09D3B" roughness={0.52} metalness={0.04} />
            </mesh>
          ))}
        </group>
      )
    }

    case 'uthappa': {
      const discs: [number, number, number][] = isFull
        ? [
          [-0.24, -0.11, -0.1],
          [-0.14, -0.01, 0.16],
        ]
        : [[-0.2, -0.11, 0.04]]
      return (
        <group>
          {discs.map((pos, idx) => (
            <group key={idx} position={pos}>
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.52, 0.54, 0.09, 32]} />
                <meshStandardMaterial color="#CE8132" roughness={0.6} />
              </mesh>
              {[
                [-0.2, 0.05, -0.15, '#8F2D3C'],
                [0.14, 0.05, -0.18, '#4D7A34'],
                [-0.08, 0.05, 0.2, '#8F2D3C'],
                [0.22, 0.05, 0.12, '#8F2D3C'],
                [0.0, 0.05, -0.02, '#4D7A34'],
                [-0.26, 0.05, 0.08, '#4D7A34'],
              ].map(([x, y, z, col], tIdx) => (
                <mesh key={tIdx} position={[x as number, y as number, z as number]}>
                  <boxGeometry args={[0.07, 0.025, 0.07]} />
                  <meshStandardMaterial color={col as string} roughness={0.7} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )
    }
  }
}

function ViewerCameraController({
  angle,
  controlsRef,
}: {
  angle: ViewerAngle
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}) {
  const { camera } = useThree()
  const desiredPos = useRef(new THREE.Vector3(...VIEWER_ANGLES.threeQuarter.pos))
  const desiredTarget = useRef(new THREE.Vector3(...VIEWER_ANGLES.threeQuarter.target))
  const animating = useRef(false)

  useEffect(() => {
    const cfg = VIEWER_ANGLES[angle]
    desiredPos.current.set(...cfg.pos)
    desiredTarget.current.set(...cfg.target)
    animating.current = true
  }, [angle])

  useFrame((_, delta) => {
    if (!animating.current) return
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

export function FoodViewer3D() {
  const { viewerState, openViewer, closeViewer, addToTray, language, t } = useStore()
  const prefersReducedMotion = !!useReducedMotion()
  const [angle, setAngle] = useState<ViewerAngle>('threeQuarter')
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const webglOk = useMemo(() => isWebGLAvailable(), [])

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
      <DialogContent className="max-w-3xl overflow-hidden p-0">
        <div className="grid md:grid-cols-12">
          {/* 3D Banana-Leaf Thali Viewport */}
          <div className="relative h-[290px] border-b border-border bg-[#EFE7D8] sm:h-[360px] md:col-span-7 md:border-b-0 md:border-r">
            {webglOk ? (
              <WebGLErrorBoundary
                fallbackTitle={t.webglUnavailableTitle}
                fallbackBody={t.webglUnavailableBody}
              >
                <Canvas
                  shadows
                  dpr={[1, 2]}
                  camera={{ position: VIEWER_ANGLES.threeQuarter.pos, fov: 36 }}
                  gl={{ antialias: true }}
                >
                  <color attach="background" args={['#EFE7D8']} />
                  <hemisphereLight args={['#FFFDF8', '#705D49', 1.0]} />
                  <directionalLight
                    position={[3.5, 5, 3]}
                    intensity={1.55}
                    color="#FFF2DC"
                    castShadow
                    shadow-mapSize={[1024, 1024]}
                  />
                  <directionalLight position={[-3, 2, -2]} intensity={0.45} color="#E6EEF6" />

                  <Suspense fallback={null}>
                    <group position={[0, -0.05, 0]}>
                      <BrassBananaLeafThali />
                      <DishGeometry preset={item.modelPreset} plate={plate} />
                      {!prefersReducedMotion && (
                        <SteamParticles
                          origin={[-0.1, 0.1, 0]}
                          count={16}
                          spread={0.4}
                          height={0.8}
                          speed={0.45}
                          size={0.04}
                        />
                      )}
                    </group>
                    <ContactShadows
                      position={[0, -0.25, 0]}
                      opacity={0.28}
                      scale={4.5}
                      blur={2}
                      far={2}
                      color="#191613"
                    />
                  </Suspense>

                  <ViewerCameraController angle={angle} controlsRef={controlsRef} />

                  <OrbitControls
                    ref={controlsRef}
                    enablePan={false}
                    enableDamping
                    dampingFactor={0.07}
                    autoRotate={!prefersReducedMotion}
                    autoRotateSpeed={0.9}
                    minDistance={1.7}
                    maxDistance={4.2}
                    minPolarAngle={Math.PI / 8}
                    maxPolarAngle={Math.PI / 2 - 0.12}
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
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground/85 backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>{t.viewerHint}</span>
              </div>

              {webglOk && (
                <div className="pointer-events-auto flex items-center gap-1 rounded-md border border-border bg-card/90 p-1 backdrop-blur-sm">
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
                      className={`tap-target rounded px-2 py-1 text-[11px] font-semibold transition-colors ${angle === key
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
                    className={`tap-target rounded-md border p-3 text-left transition-colors ${!halfAllowed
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
                    className={`tap-target rounded-md border p-3 text-left transition-colors ${effectivePlate === 'full'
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
