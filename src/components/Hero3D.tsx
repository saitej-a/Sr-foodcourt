import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { ArrowDown, MapPin, Move3d, Phone, RotateCcw } from 'lucide-react'
import { useStore, PRIMARY_PHONE } from '@/context/StoreContext'
import { Button } from '@/components/ui/button'
import { SteamParticles } from './SteamParticles'
import { isWebGLAvailable, WebGLErrorBoundary } from './WebGLErrorBoundary'

type HeroCameraPreset = 'truck' | 'counter' | 'overhead'

const CAMERA_PRESETS: Record<
  HeroCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  truck: { pos: [6.35, 2.85, 4.75], target: [0, 1.0, -0.15] },
  counter: { pos: [5.45, 2.12, -0.52], target: [0.3, 1.48, -0.52] },
  overhead: { pos: [0.2, 8.6, 2.1], target: [0, 0.5, -0.2] },
}

function createSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  fg: string,
  border: string,
  subtitleColor: string,
  width = 1024,
  height = 256,
  titleSize = 68,
  subSize = 30
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = border
    ctx.lineWidth = 8
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28)

    ctx.fillStyle = fg
    ctx.font = `800 ${titleSize}px Arial, Helvetica, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, canvas.width / 2, Math.round(height * 0.4), canvas.width - 80)

    ctx.fillStyle = subtitleColor
    ctx.font = `700 ${subSize}px "Courier New", monospace`
    ctx.fillText(subtitle, canvas.width / 2, Math.round(height * 0.72), canvas.width - 80)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function Wheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      {/* Tire */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.24, 28]} />
        <meshStandardMaterial color="#191613" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Rim */}
      <mesh>
        <cylinderGeometry args={[0.21, 0.21, 0.25, 20]} />
        <meshStandardMaterial color="#E5DEC9" roughness={0.32} metalness={0.78} />
      </mesh>
      {/* Brass Hub Cap */}
      <mesh>
        <cylinderGeometry args={[0.085, 0.085, 0.265, 16]} />
        <meshStandardMaterial color="#C8831A" roughness={0.35} metalness={0.68} />
      </mesh>
    </group>
  )
}

function FoodTruckModel({ reducedMotion }: { reducedMotion: boolean }) {
  const truckRef = useRef<THREE.Group>(null)

  const roofSideTex = useMemo(
    () =>
      createSignTexture(
        'S R FOOD COURT',
        'VELGATOOR · SH 7',
        '#191613',
        '#FAF6EE',
        '#C8831A',
        '#E8B458',
        1024,
        256,
        68,
        30
      ),
    []
  )
  const roofFrontTex = useMemo(
    () =>
      createSignTexture(
        'S R FOOD COURT',
        'TIFFINS · 6AM–2PM',
        '#191613',
        '#FAF6EE',
        '#C8831A',
        '#E8B458',
        512,
        256,
        46,
        24
      ),
    []
  )
  const sidePanelTex = useMemo(
    () =>
      createSignTexture(
        'S R FOOD COURT',
        '06:00 – 14:00 DAILY',
        '#1F1B17',
        '#FAF6EE',
        '#C8831A',
        '#D9C9AE',
        1024,
        256,
        66,
        30
      ),
    []
  )

  const roofSignMaterials = useMemo(() => {
    const sideMat = new THREE.MeshStandardMaterial({ map: roofSideTex, roughness: 0.4 })
    const frontMat = new THREE.MeshStandardMaterial({ map: roofFrontTex, roughness: 0.4 })
    const topBottomMat = new THREE.MeshStandardMaterial({ color: '#191613', roughness: 0.55 })
    // BoxGeometry material order: +X, -X, +Y, -Y, +Z, -Z
    return [sideMat, sideMat, topBottomMat, topBottomMat, frontMat, frontMat]
  }, [roofSideTex, roofFrontTex])

  useEffect(() => {
    return () => {
      roofSideTex.dispose()
      roofFrontTex.dispose()
      sidePanelTex.dispose()
      roofSignMaterials.forEach((m) => m.dispose())
    }
  }, [roofSideTex, roofFrontTex, sidePanelTex, roofSignMaterials])

  useFrame(({ clock }) => {
    if (!truckRef.current || reducedMotion) return
    truckRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.6) * 0.005
  })

  return (
    <group position={[0, -0.45, 0]}>
      {/* Warm Limestone Forecourt Platform (cylinderGeometry is already Y-up horizontal) */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.4, 0.05, 64]} />
        <meshStandardMaterial color="#E7DEC9" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 0]} receiveShadow>
        <ringGeometry args={[4.26, 4.35, 64]} />
        <meshStandardMaterial color="#C8831A" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <cylinderGeometry args={[5.8, 5.8, 0.03, 64]} />
        <meshStandardMaterial color="#F2EADF" roughness={0.95} />
      </mesh>

      <group ref={truckRef}>
        {/* Chassis Frame */}
        <RoundedBox args={[1.82, 0.18, 4.25]} radius={0.03} position={[0, 0.46, 0.02]} castShadow>
          <meshStandardMaterial color="#191613" roughness={0.7} metalness={0.25} />
        </RoundedBox>

        {/* Wheels (grounded cleanly at y = 0.36 with wheel-well clearance) */}
        <Wheel position={[-0.96, 0.36, 1.42]} />
        <Wheel position={[0.96, 0.36, 1.42]} />
        <Wheel position={[-0.96, 0.36, -1.25]} />
        <Wheel position={[0.96, 0.36, -1.25]} />

        {/* Kitchen Body — Cast-Iron Charcoal Lower */}
        <RoundedBox
          args={[2.0, 0.72, 3.05]}
          radius={0.04}
          position={[0, 0.98, -0.52]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1D1916" roughness={0.58} />
        </RoundedBox>

        {/* Kitchen Body — Warm Cotton Ivory Upper */}
        <RoundedBox
          args={[2.0, 1.16, 3.05]}
          radius={0.04}
          position={[0, 1.92, -0.52]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#FAF5EB" roughness={0.38} />
        </RoundedBox>

        {/* Brass Belt Trim */}
        <mesh position={[0, 1.35, -0.52]} castShadow>
          <boxGeometry args={[2.03, 0.075, 3.08]} />
          <meshStandardMaterial color="#C8831A" roughness={0.35} metalness={0.55} />
        </mesh>

        {/* Driver Cab — Charcoal Lower */}
        <RoundedBox
          args={[1.88, 0.68, 1.24]}
          radius={0.05}
          position={[0, 0.96, 1.6]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1D1916" roughness={0.55} />
        </RoundedBox>

        {/* Driver Cab — Warm Cotton Upper */}
        <RoundedBox
          args={[1.82, 0.86, 1.04]}
          radius={0.06}
          position={[0, 1.66, 1.48]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#FAF5EB" roughness={0.38} />
        </RoundedBox>

        {/* Cab Brass Belt Accent (wrapped cleanly around lower cab shoulder) */}
        <mesh position={[0, 1.24, 1.6]} castShadow>
          <boxGeometry args={[1.9, 0.055, 1.25]} />
          <meshStandardMaterial color="#C8831A" roughness={0.35} metalness={0.55} />
        </mesh>

        {/* Windshield (flush in front of cab upper with realistic backward rake) */}
        <mesh position={[0, 1.71, 2.005]} rotation={[-0.04, 0, 0]}>
          <boxGeometry args={[1.54, 0.52, 0.04]} />
          <meshStandardMaterial color="#211D19" roughness={0.14} metalness={0.6} />
        </mesh>

        {/* Side Cab Windows */}
        <mesh position={[0.92, 1.7, 1.5]}>
          <boxGeometry args={[0.04, 0.48, 0.64]} />
          <meshStandardMaterial color="#211D19" roughness={0.14} metalness={0.6} />
        </mesh>
        <mesh position={[-0.92, 1.7, 1.5]}>
          <boxGeometry args={[0.04, 0.48, 0.64]} />
          <meshStandardMaterial color="#211D19" roughness={0.14} metalness={0.6} />
        </mesh>

        {/* Front Bumper & Grille */}
        <RoundedBox args={[1.96, 0.16, 0.2]} radius={0.03} position={[0, 0.6, 2.24]} castShadow>
          <meshStandardMaterial color="#2D2721" roughness={0.45} metalness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.92, 2.23]}>
          <boxGeometry args={[0.9, 0.26, 0.04]} />
          <meshStandardMaterial color="#12100D" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Warm Morning Headlights + Amber Indicators */}
        <mesh position={[-0.64, 0.92, 2.22]}>
          <boxGeometry args={[0.22, 0.13, 0.05]} />
          <meshStandardMaterial color="#FFF3D1" emissive="#FFE3A1" emissiveIntensity={1.25} />
        </mesh>
        <mesh position={[0.64, 0.92, 2.22]}>
          <boxGeometry args={[0.22, 0.13, 0.05]} />
          <meshStandardMaterial color="#FFF3D1" emissive="#FFE3A1" emissiveIntensity={1.25} />
        </mesh>
        <mesh position={[-0.81, 0.92, 2.22]}>
          <boxGeometry args={[0.08, 0.13, 0.05]} />
          <meshStandardMaterial color="#E0841A" emissive="#C86D10" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0.81, 0.92, 2.22]}>
          <boxGeometry args={[0.08, 0.13, 0.05]} />
          <meshStandardMaterial color="#E0841A" emissive="#C86D10" emissiveIntensity={0.7} />
        </mesh>

        {/* Side Mirrors */}
        <mesh position={[1.03, 1.66, 1.84]} castShadow>
          <boxGeometry args={[0.12, 0.24, 0.08]} />
          <meshStandardMaterial color="#191613" roughness={0.45} />
        </mesh>
        <mesh position={[-1.03, 1.66, 1.84]} castShadow>
          <boxGeometry args={[0.12, 0.24, 0.08]} />
          <meshStandardMaterial color="#191613" roughness={0.45} />
        </mesh>

        {/* Serving Window Frame & Warm Interior Cavity */}
        <mesh position={[0.98, 1.86, -0.52]}>
          <boxGeometry args={[0.1, 0.86, 2.24]} />
          <meshStandardMaterial color="#2C2620" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[1.0, 1.86, -0.52]}>
          <boxGeometry args={[0.08, 0.78, 2.14]} />
          <meshStandardMaterial color="#211A14" roughness={0.85} />
        </mesh>

        {/* Warm Dawn Counter Strip Light */}
        <mesh position={[0.94, 2.2, -0.52]}>
          <boxGeometry args={[0.08, 0.05, 1.92]} />
          <meshStandardMaterial color="#FFE7B3" emissive="#FFD584" emissiveIntensity={1.65} />
        </mesh>

        {/* Brushed Steel Serving Counter */}
        <RoundedBox
          args={[0.44, 0.07, 2.28]}
          radius={0.015}
          position={[1.19, 1.4, -0.52]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#DDD6C8" roughness={0.25} metalness={0.82} />
        </RoundedBox>
        <mesh position={[1.08, 1.26, -1.35]} rotation={[0, 0, -0.55]}>
          <boxGeometry args={[0.04, 0.34, 0.05]} />
          <meshStandardMaterial color="#2C2620" />
        </mesh>
        <mesh position={[1.08, 1.26, 0.32]} rotation={[0, 0, -0.55]}>
          <boxGeometry args={[0.04, 0.34, 0.05]} />
          <meshStandardMaterial color="#2C2620" />
        </mesh>

        {/* Terracotta & Cream Striped Awning */}
        <group position={[1.27, 2.34, -0.52]} rotation={[0, 0, -0.35]}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <mesh key={idx} position={[0, 0, -0.98 + idx * 0.28]} castShadow>
              <boxGeometry args={[0.72, 0.045, 0.28]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#B93B21' : '#FAF5EB'}
                roughness={0.55}
              />
            </mesh>
          ))}
        </group>

        {/* Counter Props: Cast-Iron Tawa with Golden Dosa Roasting (grounded on y = 1.435) */}
        <group position={[1.16, 1.455, -0.92]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 24]} />
            <meshStandardMaterial color="#191613" roughness={0.58} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.04, 0]} rotation={[0.1, 0.4, Math.PI / 2]} castShadow>
            <coneGeometry args={[0.08, 0.34, 16]} />
            <meshStandardMaterial color="#D98A26" roughness={0.36} metalness={0.05} />
          </mesh>
        </group>

        {/* Counter Props: Brass-Trimmed Idli Steamer (grounded on y = 1.435) */}
        <group position={[1.17, 1.565, -0.22]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.17, 0.26, 20]} />
            <meshStandardMaterial color="#E5DFD2" roughness={0.22} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.135, 0]} castShadow>
            <sphereGeometry args={[0.18, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#EFE9DD" roughness={0.2} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.325, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#C8831A" roughness={0.35} metalness={0.65} />
          </mesh>
        </group>

        {/* Counter Props: Chutney & Sambar Vessels (grounded on y = 1.435) */}
        <mesh position={[1.2, 1.505, 0.28]} castShadow>
          <cylinderGeometry args={[0.11, 0.09, 0.14, 16]} />
          <meshStandardMaterial color="#C8831A" roughness={0.32} metalness={0.7} />
        </mesh>
        <mesh position={[1.18, 1.495, 0.04]} castShadow>
          <cylinderGeometry args={[0.09, 0.07, 0.12, 16]} />
          <meshStandardMaterial color="#DED8CA" roughness={0.28} metalness={0.8} />
        </mesh>

        {/* Left Side Branded Panel */}
        <mesh position={[-1.01, 1.88, -0.52]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.35, 0.65]} />
          <meshStandardMaterial map={sidePanelTex} roughness={0.45} />
        </mesh>

        {/* 4-Sided Roof Lightbox Signboard */}
        <mesh position={[0, 2.71, -0.52]} material={roofSignMaterials} castShadow>
          <boxGeometry args={[0.88, 0.42, 2.25]} />
        </mesh>

        {/* Roof Exhaust Chimney */}
        <mesh position={[-0.65, 2.63, -1.65]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.26, 16]} />
          <meshStandardMaterial color="#DDD6C8" roughness={0.3} metalness={0.8} />
        </mesh>

        {!reducedMotion && (
          <>
            <SteamParticles
              origin={[1.17, 1.9, -0.22]}
              count={16}
              spread={0.15}
              height={0.8}
              speed={0.45}
              size={0.04}
            />
            <SteamParticles
              origin={[-0.65, 2.8, -1.65]}
              count={20}
              spread={0.2}
              height={1.0}
              speed={0.4}
              size={0.055}
            />
          </>
        )}
      </group>
    </group>
  )
}

function CameraController({
  preset,
  controlsRef,
  resetSignal,
}: {
  preset: HeroCameraPreset
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  resetSignal: number
}) {
  const { camera } = useThree()
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.truck.pos))
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.truck.target))
  const isAnimating = useRef(false)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset]
    desiredPos.current.set(...cfg.pos)
    desiredTarget.current.set(...cfg.target)
    if (isFirstRender.current) {
      isFirstRender.current = false
      camera.position.set(...cfg.pos)
      if (controlsRef.current) {
        controlsRef.current.target.set(...cfg.target)
        controlsRef.current.update()
      }
      return
    }
    isAnimating.current = true
  }, [preset, resetSignal, camera, controlsRef])

  useFrame((_, delta) => {
    if (!isAnimating.current) return
    const step = 1 - Math.exp(-delta * 6)
    camera.position.lerp(desiredPos.current, step)
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step)
      controlsRef.current.update()
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.03) {
      isAnimating.current = false
    }
  })

  return null
}

export function Hero3D() {
  const { t, language } = useStore()
  const prefersReducedMotion = !!useReducedMotion()
  const [preset, setPreset] = useState<HeroCameraPreset>('truck')
  const [resetSignal, setResetSignal] = useState(0)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const webglOk = useMemo(() => isWebGLAvailable(), [])

  const scrollToMenu = () => {
    document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  const highlightTarget = language === 'te' ? 'రాజారాంపల్లి' : 'RAJARAMPALLI'
  const highlightIdx = t.heroTitle.indexOf(highlightTarget)

  return (
    <section className="overflow-x-hidden border-b border-border bg-background">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        {/* Left: Direct Editorial Copy */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <h1
            className={`heading-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-[2.75rem] ${language === 'te' ? 'telugu-text leading-[1.28]' : 'leading-[1.12]'
              }`}
          >
            {highlightIdx === -1 ? (
              t.heroTitle
            ) : (
              <>
                {t.heroTitle.slice(0, highlightIdx)}
                <span className="inline-block rounded-md border border-ferrari bg-ferrari-deep px-2.5 py-0.5 text-white shadow-sm">
                  {highlightTarget}
                </span>
                {t.heroTitle.slice(highlightIdx + highlightTarget.length)}
              </>
            )}
          </h1>

          <p
            className={`copy-pretty max-w-[46ch] text-sm leading-relaxed text-muted-foreground sm:text-base ${language === 'te' ? 'telugu-text' : ''
              }`}
          >
            {t.heroSubtitle}
          </p>

          <dl className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-card p-3.5 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <dt className="sr-only">{t.heroAddressLabel}</dt>
                <dd
                  className={`font-semibold text-foreground ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.heroLocation}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span
                className="mt-1.5 inline-block size-2 shrink-0 rounded-full bg-leaf"
                aria-hidden="true"
              />
              <div>
                <dt className="sr-only">{t.heroHoursLabel}</dt>
                <dd
                  className={`font-medium text-foreground/85 ${language === 'te' ? 'telugu-text' : ''
                    }`}
                >
                  {t.heroStatusOpen}
                </dd>
              </div>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              variant="terracotta"
              onClick={scrollToMenu}
              className="gap-2 font-semibold"
            >
              <span className={language === 'te' ? 'telugu-text' : ''}>{t.heroOrderBtn}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              asChild
              className="gap-2 font-mono text-xs sm:text-sm"
            >
              <a href={`tel:${PRIMARY_PHONE.replace(/\s+/g, '')}`}>
                <Phone className="h-4 w-4 text-brass-deep" aria-hidden="true" />
                <span>{t.heroCallBtn}</span>
              </a>
            </Button>
          </div>
        </div>

        {/* Right: Warm Morning Studio 3D Viewport */}
        <div className="flex min-w-0 w-full flex-col gap-2.5 lg:col-span-7">
          <div className="relative h-[300px] w-full overflow-hidden rounded-xl border border-border bg-[#EFE7D8] shadow-[0_8px_30px_rgba(25,22,19,0.06)] sm:h-[400px]">
            {webglOk ? (
              <WebGLErrorBoundary
                fallbackTitle={t.webglUnavailableTitle}
                fallbackBody={t.webglUnavailableBody}
              >
                <Canvas
                  shadows
                  dpr={[1, 2]}
                  camera={{ position: CAMERA_PRESETS.truck.pos, fov: 40 }}
                  gl={{ antialias: true, powerPreference: 'high-performance' }}
                >
                  <color attach="background" args={['#EFE7D8']} />
                  <fog attach="fog" args={['#EFE7D8', 12, 24]} />

                  <hemisphereLight args={['#FFFDF8', '#8C7A65', 1.0]} />
                  <directionalLight
                    position={[6, 8, 5]}
                    intensity={1.6}
                    color="#FFF2DC"
                    castShadow
                    shadow-mapSize={[1024, 1024]}
                    shadow-camera-near={1}
                    shadow-camera-far={20}
                    shadow-camera-left={-5}
                    shadow-camera-right={5}
                    shadow-camera-top={5}
                    shadow-camera-bottom={-5}
                  />
                  <directionalLight position={[-5, 4, -4]} intensity={0.45} color="#E6EEF6" />

                  <Suspense fallback={null}>
                    <FoodTruckModel reducedMotion={prefersReducedMotion} />
                    <ContactShadows
                      position={[0, -0.44, 0]}
                      opacity={0.28}
                      scale={10}
                      blur={2.2}
                      far={4}
                      color="#191613"
                    />
                  </Suspense>

                  <CameraController
                    preset={preset}
                    controlsRef={controlsRef}
                    resetSignal={resetSignal}
                  />

                  <OrbitControls
                    ref={controlsRef}
                    target={CAMERA_PRESETS.truck.target}
                    enablePan={false}
                    enableDamping
                    dampingFactor={0.06}
                    autoRotate={false}
                    minDistance={3.6}
                    maxDistance={10.5}
                    minPolarAngle={0.08}
                    maxPolarAngle={Math.PI / 2 - 0.08}
                  />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="font-display text-base font-bold text-foreground">
                  {t.webglUnavailableTitle}
                </p>
                <p className="mt-1 max-w-[36ch] text-xs text-muted-foreground">
                  {t.webglUnavailableBody}
                </p>
              </div>
            )}

            {webglOk && (
              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-md border border-border bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground/85 shadow-sm backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>{t.heroHint}</span>
              </div>
            )}
          </div>

          {/* Camera Preset Bar cleanly below viewport so mobile never clips or overlaps */}
          {webglOk && (
            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2 sm:gap-2 sm:px-3">
              <div className="flex min-w-0 flex-wrap items-center gap-1">
                {(
                  [
                    ['truck', t.heroPresetTruck],
                    ['counter', t.heroPresetCounter],
                    ['overhead', t.heroPresetTop],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPreset(key)
                      setResetSignal((n) => n + 1)
                    }}
                    className={`tap-target rounded-md px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5 sm:py-1.5 sm:text-xs ${preset === key
                      ? 'bg-tawa text-cotton'
                      : 'text-foreground/75 hover:bg-secondary hover:text-foreground'
                      } ${language === 'te' ? 'telugu-text' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreset('truck')
                  setResetSignal((n) => n + 1)
                }}
                aria-label={t.heroResetView}
                className="tap-target inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className={language === 'te' ? 'telugu-text' : ''}>{t.heroResetView}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
