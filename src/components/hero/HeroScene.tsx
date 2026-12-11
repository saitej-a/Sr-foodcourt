import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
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

export function HeroCanvas({
  preset,
  resetSignal,
  reducedMotion,
}: {
  preset: HeroCameraPreset
  resetSignal: number
  reducedMotion: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  // Drag-to-rotate only where there is a mouse. On phones the canvas must not
  // swallow vertical swipes, so the camera presets do the exploring there.
  const dragEnabled = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches,
    []
  )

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
    <div ref={wrapperRef} className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: CAMERA_PRESETS.truck.pos, fov: 42 }}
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
          shadow-mapSize={[2048, 2048]}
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

        <Suspense fallback={null}>
          <FoodTruck reducedMotion={reducedMotion} />
          <ContactShadows
            position={[0, -0.44, 0]}
            opacity={0.34}
            scale={12}
            blur={2.4}
            far={4.5}
            resolution={512}
            color="#191613"
          />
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
    </div>
  )
}
