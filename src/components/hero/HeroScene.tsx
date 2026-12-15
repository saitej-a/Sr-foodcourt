import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FoodTruck } from '@/components/three/FoodTruck'

export type HeroCameraPreset = 'truck' | 'counter' | 'overhead'

export const CAMERA_PRESETS: Record<
  HeroCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  truck: { pos: [3.9, 2.6, 5.0], target: [0, 1.45, -0.2] },
  counter: { pos: [3.25, 2.15, 0.85], target: [1.0, 1.82, -0.62] },
  overhead: { pos: [2.6, 6.8, 2.6], target: [0.05, 1.15, 0] },
}

type DragState = {
  /** Truck yaw in radians, advanced by horizontal finger movement. */
  rotation: number
  /** Radians per frame remaining after release. */
  velocity: number
  dragging: boolean
  lastX: number
}

function InvalidateBridge({
  invalidateRef,
}: {
  invalidateRef: React.MutableRefObject<(() => void) | null>
}) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    invalidateRef.current = invalidate
    return () => {
      invalidateRef.current = null
    }
  }, [invalidate, invalidateRef])
  return null
}

/** Applies finger-drag yaw to the truck only, so the studio stays put. */
function TruckDragRotator({
  drag,
  reducedMotion,
  children,
}: {
  drag: React.RefObject<DragState>
  reducedMotion: boolean
  children: React.ReactNode
}) {
  const group = useRef<THREE.Group>(null)
  const invalidate = useThree((state) => state.invalidate)

  useFrame((_, delta) => {
    const state = drag.current
    const node = group.current
    if (!state || !node) return
    if (!state.dragging && state.velocity !== 0) {
      state.rotation += state.velocity * delta * 60
      state.velocity *= Math.exp(-delta * 5)
      if (Math.abs(state.velocity) < 0.00002) {
        state.velocity = 0
      } else {
        invalidate()
      }
    } else if (state.dragging) {
      invalidate()
    }
    node.rotation.y = state.rotation
  })

  useEffect(() => {
    if (reducedMotion && drag.current) drag.current.velocity = 0
  }, [reducedMotion, drag])

  return <group ref={group}>{children}</group>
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
  const { camera, invalidate } = useThree()
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.truck.pos))
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.truck.target))
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.truck.target))
  const isAnimating = useRef(false)
  const isFirstRender = useRef(true)

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset]
    desiredPos.current.set(...cfg.pos)
    desiredTarget.current.set(...cfg.target)
    if (isFirstRender.current) {
      isFirstRender.current = false
      camera.position.set(...cfg.pos)
      currentTarget.current.set(...cfg.target)
      if (controlsRef.current) {
        controlsRef.current.target.set(...cfg.target)
        controlsRef.current.update()
      } else {
        camera.lookAt(currentTarget.current)
      }
      invalidate()
      return
    }
    isAnimating.current = true
    invalidate()
  }, [preset, resetSignal, camera, controlsRef, invalidate])

  useFrame((_, delta) => {
    if (!isAnimating.current) return
    invalidate()
    const step = 1 - Math.exp(-delta * 6)
    camera.position.lerp(desiredPos.current, step)
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step)
      controlsRef.current.update()
    } else {
      currentTarget.current.lerp(desiredTarget.current, step)
      camera.lookAt(currentTarget.current)
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.03) {
      isAnimating.current = false
    }
  })

  return null
}

/** Warm-morning studio environment built from area lights, no network fetch. */
function StudioEnvironment() {
  return (
    <Environment resolution={192} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#FFF4E0"
        position={[5, 6, 5]}
        rotation={[-0.9, 0.6, 0]}
        scale={[8, 8, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.9}
        color="#DCE9F7"
        position={[-6, 3.5, -3]}
        rotation={[-0.4, -1.9, 0]}
        scale={[7, 6, 1]}
      />
      <Lightformer
        form="ring"
        intensity={1.4}
        color="#FFDFAE"
        position={[0, 7, -1]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={4}
      />
      <Lightformer form="rect" intensity={0.5} color="#FFFFFF" position={[0, 1, 9]} scale={[10, 6, 1]} />
    </Environment>
  )
}

/**
 * The first frames are the expensive ones, so the renderer has to be known
 * before the canvas exists: `onCreated` only reports back after the studio has
 * already been compiled at full quality, which costs seconds on a software
 * renderer (headless checks, llvmpipe VMs, very old phones).
 */
function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const probe = document.createElement('canvas')
    const gl = (probe.getContext('webgl2') ?? probe.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return false
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|software|angle \(software/i.test(renderer)
  } catch {
    return false
  }
}

export function HeroCanvas({
  preset,
  resetSignal,
  reducedMotion,
  paused = false,
}: {
  preset: HeroCameraPreset
  resetSignal: number
  reducedMotion: boolean
  /** Suspends the render loop while another 3D scene (dish viewer) is on screen. */
  paused?: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  // Software renderers (headless checks, low-end phones) stall on the full
  // studio at high DPI: drop shadows and extra pixels there. Known before the
  // canvas mounts, so the very first frame is already the cheap one.
  const [softwareGl, setSoftwareGl] = useState(detectSoftwareGl)
  // Mouse and trackpad orbit the camera. Touch spins the truck itself through a
  // pan-y overlay, so a horizontal swipe rotates it and a vertical one still
  // scrolls the page. Narrow viewports get the touch layer even with a mouse
  // (the layout is the phone layout there), so the behaviour always matches the
  // hint that is shown.
  const [dragEnabled, setDragEnabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine) and (min-width: 768px)').matches
  )

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (min-width: 768px)')
    const update = () => setDragEnabled(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  const drag = useRef<DragState>({ rotation: 0, velocity: 0, dragging: false, lastX: 0 })
  const invalidateRef = useRef<(() => void) | null>(null)
  const lowPower = softwareGl || !dragEnabled

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state.dragging) return
    state.dragging = false
    if (state.velocity !== 0) invalidateRef.current?.()
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  useEffect(() => {
    const el = wrapperRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      setInView(entries[0]?.isIntersecting ?? true)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <Canvas
        shadows={!lowPower}
        dpr={softwareGl ? 1 : !dragEnabled ? [1, 1.25] : [1, 1.5]}
        frameloop={inView && !paused ? (lowPower ? 'demand' : 'always') : 'never'}
        camera={{ position: CAMERA_PRESETS.truck.pos, fov: 42 }}
        onCreated={({ gl }) => {
          // Software renderers (and some mobile GPUs) drop the context when
          // readbacks stack up; allow the restore instead of failing forever.
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
          })
          try {
            const ext = gl.getContext().getExtension('WEBGL_debug_renderer_info')
            if (ext) {
              const renderer = String(gl.getContext().getParameter(ext.UNMASKED_RENDERER_WEBGL))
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
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
      >
        <color attach="background" args={['#EFE7D8']} />
        <fog attach="fog" args={['#EFE7D8', 11, 22]} />

        <StudioEnvironment />

        <hemisphereLight args={['#FFFDF8', '#8C7A65', 0.55]} />
        <directionalLight
          position={[5.5, 7.5, 4.5]}
          intensity={2.1}
          color="#FFF1D6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-5.5}
          shadow-camera-right={5.5}
          shadow-camera-top={5.5}
          shadow-camera-bottom={-5.5}
        />
        <directionalLight position={[-5, 3.5, -4]} intensity={0.7} color="#D9E6F5" />
        <directionalLight position={[1.5, 2.4, 6]} intensity={0.45} color="#FFE7C2" />

        <InvalidateBridge invalidateRef={invalidateRef} />

        <Suspense fallback={null}>
          <TruckDragRotator drag={drag} reducedMotion={reducedMotion}>
            <FoodTruck reducedMotion={reducedMotion} showSteam={!reducedMotion && !lowPower} />
            <ContactShadows
              frames={1}
              position={[0, -0.44, 0]}
              opacity={0.34}
              scale={12}
              blur={2.4}
              far={4.5}
              resolution={lowPower ? 256 : 512}
              color="#191613"
            />
          </TruckDragRotator>
        </Suspense>

        <CameraController preset={preset} controlsRef={controlsRef} resetSignal={resetSignal} />

        {dragEnabled && (
          <OrbitControls
            ref={controlsRef}
            target={CAMERA_PRESETS.truck.target}
            enablePan={false}
            enableDamping
            dampingFactor={0.06}
            autoRotate={false}
            minDistance={3.4}
            maxDistance={11}
            minPolarAngle={0.12}
            maxPolarAngle={Math.PI / 2 - 0.06}
          />
        )}
      </Canvas>

      {!dragEnabled && (
        <div
          className="absolute inset-0"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(event) => {
            drag.current.dragging = true
            drag.current.lastX = event.clientX
            drag.current.velocity = 0
            event.currentTarget.setPointerCapture?.(event.pointerId)
          }}
          onPointerMove={(event) => {
            const state = drag.current
            if (!state.dragging) return
            const step = (event.clientX - state.lastX) * 0.009
            state.lastX = event.clientX
            state.rotation += step
            state.velocity = reducedMotion ? 0 : step
            invalidateRef.current?.()
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      )}
    </div>
  )
}
