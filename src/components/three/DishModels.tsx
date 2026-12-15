import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { FoodModelPreset, PlateType } from '@/types'
import { createBananaLeafTexture, createFoodSurface } from './textures'

function useDisposable<T extends { dispose: () => void }>(factory: () => T) {
  const value = useMemo(factory, [])
  useEffect(() => () => value.dispose(), [value])
  return value
}

/** Breaks up perfect primitives so surfaces read as hand-made food. */
function roughen(geometry: THREE.BufferGeometry, amount: number, freq = 7) {
  const position = geometry.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i)
    const n =
      Math.sin(v.x * freq) * Math.cos(v.z * freq * 0.9) +
      0.6 * Math.sin(v.y * freq * 1.7 + v.x * 3.1)
    v.addScaledVector(v.clone().normalize(), n * amount)
    position.setXYZ(i, v.x, v.y, v.z)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  return geometry
}

function lathe(points: [number, number][], segments = 64) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments
  )
}

/** Stainless thali with a brass rim, lined with a fresh banana leaf. */
export function DishThali() {
  const leafTexture = useDisposable(createBananaLeafTexture)

  const plateGeometry = useMemo(
    () =>
      lathe([
        [0, 0],
        [1.2, 0],
        [1.27, 0.018],
        [1.3, 0.06],
        [1.33, 0.1],
        [1.355, 0.15],
        [1.325, 0.152],
        [1.285, 0.108],
        [1.25, 0.062],
        [1.2, 0.036],
        [0, 0.036],
      ]),
    []
  )
  useEffect(() => () => plateGeometry.dispose(), [plateGeometry])

  const leafGeometry = useMemo(() => {
    const geo = new THREE.CircleGeometry(1.17, 96)
    const position = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i)
      const y = position.getY(i)
      const r = Math.hypot(x, y)
      // gentle curl so the leaf is not a flat disc
      position.setZ(i, 0.012 * Math.sin(r * 3.4) + 0.02 * (r / 1.17) ** 3)
    }
    position.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [])
  useEffect(() => () => leafGeometry.dispose(), [leafGeometry])

  return (
    <group position={[0, -0.22, 0]}>
      <mesh geometry={plateGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color="#D9D3C5"
          roughness={0.16}
          metalness={0.98}
          envMapIntensity={1.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.345, 0.012, 8, 96]} />
        <meshStandardMaterial color="#CFC8B9" roughness={0.28} metalness={0.92} />
      </mesh>
      <mesh
        geometry={leafGeometry}
        position={[0, 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0.12]}
        receiveShadow
      >
        <meshPhysicalMaterial
          map={leafTexture}
          roughness={0.42}
          metalness={0.04}
          clearcoat={0.35}
          clearcoatRoughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

type KatoriProps = {
  position: [number, number, number]
  kind: 'tomato' | 'groundnut'
}

/** Stainless katori with tomato or peanut chutney, tempering and an oil sheen. */
export function Katori({ position, kind }: KatoriProps) {
  const tomato = useDisposable(() =>
    createFoodSurface({
      base: '#C1401D',
      shade: '#8A2610',
      highlight: '#E4663C',
      poreCount: 200,
      poreSize: 2.4,
      grain: 0.5,
      speckle: '#F2C24A',
      speckleCount: 70,
    })
  )
  const groundnut = useDisposable(() =>
    createFoodSurface({
      base: '#C79F6B',
      shade: '#9A7443',
      highlight: '#E6C99B',
      poreCount: 340,
      poreSize: 2.6,
      grain: 0.62,
      speckle: '#8B5A2F',
      speckleCount: 90,
    })
  )

  const bowlGeometry = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.15, 0],
        [0.185, 0.012],
        [0.205, 0.05],
        [0.215, 0.095],
        [0.222, 0.132],
        [0.206, 0.136],
        [0.196, 0.104],
        [0.186, 0.052],
        [0.16, 0.022],
        [0, 0.022],
      ]),
    []
  )
  useEffect(() => () => bowlGeometry.dispose(), [bowlGeometry])

  const surface = kind === 'tomato' ? tomato : groundnut

  return (
    <group position={position}>
      <mesh geometry={bowlGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color="#E3DDD0"
          roughness={0.18}
          metalness={0.96}
          envMapIntensity={1.8}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.104, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.188, 48]} />
        <meshPhysicalMaterial
          map={surface.map}
          bumpMap={surface.bumpMap}
          bumpScale={0.006}
          roughness={kind === 'tomato' ? 0.32 : 0.62}
          metalness={0.02}
          clearcoat={kind === 'tomato' ? 0.5 : 0.15}
          clearcoatRoughness={0.3}
        />
      </mesh>
      {kind === 'tomato' ? (
        <group>
          {[
            [0.05, 0.112, -0.03],
            [-0.05, 0.112, 0.05],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[0, i, 0]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshStandardMaterial color="#241F19" roughness={0.92} />
            </mesh>
          ))}
          {[
            [-0.02, 0.114, -0.06, 0.4],
            [0.06, 0.114, 0.06, -0.7],
          ].map(([x, y, z, rot], i) => (
            <mesh key={`leaf${i}`} position={[x, y, z]} rotation={[0, rot, 0.1]}>
              <boxGeometry args={[0.042, 0.004, 0.018]} />
              <meshStandardMaterial color="#3C6B36" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ) : (
        <group>
          {[
            [0.03, 0.111, -0.02, 0.017],
            [-0.045, 0.11, 0.035, 0.014],
            [0.005, 0.112, 0.065, 0.011],
          ].map(([x, y, z, r], i) => (
            <mesh key={`nut${i}`} position={[x, y, z]} rotation={[0.2 * i, i * 0.9, 0.3]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color={i === 1 ? '#E3C79B' : '#D8B26A'} roughness={0.72} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

function Idli({ scale = 1 }: { scale?: number }) {
  const surface = useDisposable(() =>
    createFoodSurface({
      base: '#FBF6EA',
      shade: '#E7DFCC',
      highlight: '#FFFFFF',
      poreCount: 420,
      poreSize: 2.4,
      grain: 0.35,
    })
  )
  const geometry = useMemo(
    () =>
      lathe(
        [
          [0, 0],
          [0.26, 0],
          [0.27, 0.008],
          [0.255, 0.04],
          [0.21, 0.075],
          [0.15, 0.098],
          [0.075, 0.108],
          [0, 0.112],
        ],
        56
      ),
    []
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group scale={scale}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={surface.map}
          bumpMap={surface.bumpMap}
          bumpScale={0.022}
          color="#FFFBEF"
          roughness={0.86}
          metalness={0}
          clearcoat={0.06}
          clearcoatRoughness={0.7}
          sheen={0.35}
          sheenColor="#FFF8E6"
        />
      </mesh>
      {/* ghee pool on the dome */}
      <mesh position={[0, 0.109, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.09, 32]} />
        <meshPhysicalMaterial
          color="#F7C968"
          transparent
          opacity={0.55}
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0.05, 0.11, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.035, 20]} />
        <meshStandardMaterial color="#A93B20" roughness={0.65} transparent opacity={0.9} />
      </mesh>
    </group>
  )
}

function Vada({ rotation = 0 }: { rotation?: number }) {
  const crust = useDisposable(() =>
    createFoodSurface({
      base: '#B96A20',
      shade: '#7E3F0F',
      highlight: '#E0A24A',
      poreCount: 520,
      poreSize: 3.2,
      grain: 0.7,
      cracks: true,
    })
  )
  const geometry = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.17, 0.085, 32, 80)
    return roughen(geo, 0.026, 9)
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group rotation={[Math.PI / 2 - 0.06, rotation, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          map={crust.map}
          bumpMap={crust.bumpMap}
          bumpScale={0.055}
          color="#C48B4C"
          roughness={0.8}
          metalness={0.02}
        />
      </mesh>
      {[
        [0.15, 0.03, 0.05],
        [-0.14, -0.04, 0.06],
        [0.02, 0.09, 0.13],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial color="#17120E" roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function Bonda() {
  const crust = useDisposable(() =>
    createFoodSurface({
      base: '#A9571B',
      shade: '#6F3409',
      highlight: '#D9913F',
      poreCount: 460,
      poreSize: 3,
      grain: 0.65,
      cracks: true,
    })
  )
  const geometry = useMemo(() => roughen(new THREE.SphereGeometry(0.155, 40, 28), 0.014, 13), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} scale={[1, 0.94, 1]} castShadow receiveShadow>
      <meshStandardMaterial
        map={crust.map}
        bumpMap={crust.bumpMap}
        bumpScale={0.018}
        roughness={0.6}
        metalness={0.03}
      />
    </mesh>
  )
}

function Puri({ rotation = 0 }: { rotation?: number }) {
  const crust = useDisposable(() =>
    createFoodSurface({
      base: '#DFA142',
      shade: '#B0721F',
      highlight: '#F2C77A',
      poreCount: 300,
      poreSize: 4.2,
      grain: 0.5,
    })
  )
  const geometry = useMemo(() => roughen(new THREE.SphereGeometry(0.24, 44, 30), 0.02, 9), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh
      geometry={geometry}
      scale={[1.06, 0.48, 1.02]}
      rotation={[0.05, rotation, 0]}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial
        map={crust.map}
        bumpMap={crust.bumpMap}
        bumpScale={0.02}
        roughness={0.5}
        metalness={0.02}
        clearcoat={0.2}
      />
    </mesh>
  )
}

function DosaRoll({ length = 0.95, tilt = 0 }: { length?: number; tilt?: number }) {
  const crisp = useDisposable(() =>
    createFoodSurface({
      base: '#D8871F',
      shade: '#A85F12',
      highlight: '#F0B85E',
      poreCount: 340,
      poreSize: 2.2,
      grain: 0.75,
      speckle: '#7A3E0D',
      speckleCount: 90,
    })
  )
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(0.135, 0.052, length, 48, 1, false).rotateZ(Math.PI / 2.05),
    [length]
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group rotation={[0.08, tilt, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={crisp.map}
          bumpMap={crisp.bumpMap}
          bumpScale={0.018}
          color="#E4A057"
          roughness={0.44}
          metalness={0.04}
          clearcoat={0.32}
          clearcoatRoughness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* cut end of the roll, showing the layered spiral */}
      <mesh position={[-length * 0.47, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.138, 40]} />
        <meshStandardMaterial color="#F0D9A9" roughness={0.52} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-length * 0.47, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.095, 0.102, 40]} />
        <meshStandardMaterial color="#C98A3F" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-length * 0.47, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.042, 0.049, 32]} />
        <meshStandardMaterial color="#C98A3F" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Uthappa({ scale = 1 }: { scale?: number }) {
  const batter = useDisposable(() =>
    createFoodSurface({
      base: '#CE8132',
      shade: '#A65D1C',
      highlight: '#E5A45C',
      poreCount: 460,
      poreSize: 3.4,
      grain: 0.6,
    })
  )
  const geometry = useMemo(
    () =>
      lathe(
        [
          [0, 0],
          [0.32, 0],
          [0.345, 0.01],
          [0.34, 0.045],
          [0.3, 0.072],
          [0.16, 0.082],
          [0, 0.085],
        ],
        64
      ),
    []
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  const toppings: { pos: [number, number, number]; color: string }[] = [
    { pos: [-0.16, 0.086, -0.12], color: '#8E2D3B' },
    { pos: [0.13, 0.086, -0.15], color: '#4B7A32' },
    { pos: [-0.06, 0.086, 0.17], color: '#8E2D3B' },
    { pos: [0.2, 0.086, 0.1], color: '#8E2D3B' },
    { pos: [0.0, 0.086, -0.02], color: '#4B7A32' },
    { pos: [-0.24, 0.086, 0.07], color: '#4B7A32' },
  ]

  return (
    <group scale={scale}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={batter.map}
          bumpMap={batter.bumpMap}
          bumpScale={0.012}
          roughness={0.62}
          metalness={0.02}
          clearcoat={0.16}
        />
      </mesh>
      {toppings.map((t, i) => (
        <mesh key={i} position={t.pos} rotation={[-Math.PI / 2, 0, i]} scale={[1, 1, 0.35]}>
          <circleGeometry args={[0.035, 16]} />
          <meshStandardMaterial color={t.color} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0.04, 0.09, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.07, 24]} />
        <meshPhysicalMaterial color="#F5C45F" transparent opacity={0.4} roughness={0.08} clearcoat={1} />
      </mesh>
    </group>
  )
}

function Pesarattu({ scale = 1 }: { scale?: number }) {
  const batter = useDisposable(() =>
    createFoodSurface({
      base: '#6E8B3C',
      shade: '#4C6626',
      highlight: '#93AE5B',
      poreCount: 520,
      poreSize: 2.4,
      grain: 0.7,
      speckle: '#2F4517',
      speckleCount: 160,
    })
  )
  const geometry = useMemo(
    () =>
      lathe(
        [
          [0, 0],
          [0.35, 0],
          [0.37, 0.008],
          [0.365, 0.03],
          [0.33, 0.042],
          [0.18, 0.046],
          [0, 0.048],
        ],
        64
      ),
    []
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group scale={scale} rotation={[0, 0.3, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={batter.map}
          bumpMap={batter.bumpMap}
          bumpScale={0.01}
          roughness={0.55}
          metalness={0.03}
          clearcoat={0.25}
          clearcoatRoughness={0.5}
        />
      </mesh>
      {[
        [-0.16, 0.05, 0.12],
        [0.1, 0.05, -0.08],
        [0.22, 0.05, 0.14],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1, 1, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.028, 14]} />
          <meshStandardMaterial color="#A8352A" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const LAYOUTS: Record<
  FoodModelPreset,
  { full: [number, number, number][]; half: [number, number, number][] }
> = {
  idli: {
    full: [
      [-0.52, 0, -0.3],
      [-0.52, 0, 0.22],
      [-0.08, 0, -0.26],
      [-0.08, 0, 0.26],
    ],
    half: [
      [-0.42, 0, -0.12],
      [-0.1, 0, 0.16],
    ],
  },
  vada: {
    full: [
      [-0.54, 0, -0.32],
      [-0.5, 0, 0.3],
      [-0.08, 0, -0.26],
      [-0.02, 0, 0.3],
    ],
    half: [
      [-0.42, 0, -0.16],
      [-0.06, 0, 0.18],
    ],
  },
  bonda: {
    full: [
      [-0.56, 0, -0.28],
      [-0.5, 0, 0.3],
      [-0.12, 0, 0.02],
      [-0.04, 0, -0.36],
      [-0.02, 0, 0.38],
    ],
    half: [
      [-0.48, 0, -0.18],
      [-0.3, 0, 0.28],
      [-0.05, 0, 0.04],
    ],
  },
  dosa: {
    full: [
      [-0.34, 0.09, -0.16],
      [-0.3, 0.09, 0.2],
    ],
    half: [[-0.36, 0.09, 0.02]],
  },
  puri: {
    full: [
      [-0.5, 0.1, -0.3],
      [-0.44, 0.12, 0.26],
      [-0.06, 0.11, 0.0],
    ],
    half: [
      [-0.46, 0.1, -0.16],
      [-0.1, 0.12, 0.16],
    ],
  },
  uthappa: {
    full: [
      [-0.34, 0.02, -0.14],
      [-0.28, 0.02, 0.22],
    ],
    half: [[-0.34, 0.02, 0.02]],
  },
  pesarattu: {
    full: [
      [-0.32, 0.02, -0.18],
      [-0.26, 0.02, 0.2],
    ],
    half: [[-0.3, 0.02, 0.0]],
  },
}

export function DishGeometry({ preset, plate }: { preset: FoodModelPreset; plate: PlateType }) {
  const spots = LAYOUTS[preset][plate === 'full' ? 'full' : 'half']

  switch (preset) {
    case 'idli':
      return (
        <group position={[0, -0.11, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={pos}>
              <Idli />
            </group>
          ))}
        </group>
      )
    case 'vada':
      return (
        <group position={[0, -0.06, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={pos} scale={[1, 1, 1]}>
              <Vada rotation={i * 0.9} />
            </group>
          ))}
        </group>
      )
    case 'bonda':
      return (
        <group position={[0, -0.06, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={[pos[0], 0, pos[2]]} scale={[1, 1, 1]}>
              <Bonda />
            </group>
          ))}
        </group>
      )
    case 'puri':
      return (
        <group position={[0, -0.08, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={pos}>
              <Puri rotation={i * 0.6} />
            </group>
          ))}
        </group>
      )
    case 'dosa':
      return (
        <group position={[0, -0.06, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={[pos[0], pos[1], pos[2]]}>
              <DosaRoll length={i === 0 ? 0.95 : 0.85} tilt={i * 0.5} />
            </group>
          ))}
        </group>
      )
    case 'uthappa':
      return (
        <group position={[0, -0.06, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={[pos[0], 0, pos[2]]} scale={i === 0 ? 0.95 : 0.9}>
              <Uthappa />
            </group>
          ))}
        </group>
      )
    case 'pesarattu':
      return (
        <group position={[0, -0.04, 0]}>
          {spots.map((pos, i) => (
            <group key={i} position={[pos[0], 0, pos[2]]} scale={i === 0 ? 0.95 : 0.86}>
              <Pesarattu />
            </group>
          ))}
        </group>
      )
    default:
      return null
  }
}
