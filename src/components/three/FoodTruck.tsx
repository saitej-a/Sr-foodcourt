import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { SteamParticles } from '@/components/SteamParticles'
import {
  createSignTexture,
  createStripeTexture,
  createTreadTexture,
  createValanceAlpha,
} from './textures'

function useDisposable<T extends { dispose: () => void }>(factory: () => T) {
  const value = useMemo(factory, [])
  useEffect(() => () => value.dispose(), [value])
  return value
}

const IVORY = '#F7F1E3'
const CHARCOAL = '#1E1915'
const BRASS = '#2563EB'
const STEEL = '#D9D3C6'

function useTruckMaterials() {
  return useMemo(
    () => ({
      ivory: (
        <meshPhysicalMaterial
          color={IVORY}
          roughness={0.34}
          metalness={0.05}
          clearcoat={0.45}
          clearcoatRoughness={0.32}
          envMapIntensity={1.5}
        />
      ),
      ivoryPanel: (
        <meshPhysicalMaterial
          color="#FBF6EA"
          roughness={0.28}
          metalness={0.06}
          clearcoat={0.55}
          clearcoatRoughness={0.26}
          envMapIntensity={1.6}
        />
      ),
      charcoal: <meshStandardMaterial color={CHARCOAL} roughness={0.58} metalness={0.22} />,
      charcoalSoft: <meshStandardMaterial color="#332C25" roughness={0.78} metalness={0.1} />,
      brass: <meshStandardMaterial color={BRASS} roughness={0.28} metalness={0.85} envMapIntensity={1.4} />,
      steel: <meshStandardMaterial color={STEEL} roughness={0.24} metalness={0.92} envMapIntensity={1.6} />,
      chrome: <meshStandardMaterial color="#EFEAE0" roughness={0.12} metalness={1} envMapIntensity={1.9} />,
      glass: (
        <meshStandardMaterial
          color="#1E2830"
          roughness={0.06}
          metalness={0.55}
          transparent
          opacity={0.88}
          envMapIntensity={2.2}
        />
      ),
      warmGlow: (
        <meshStandardMaterial color="#FFE9BE" emissive="#FFD98D" emissiveIntensity={1.7} roughness={0.4} />
      ),
      rubber: <meshStandardMaterial color="#17140F" roughness={0.95} metalness={0.02} />,
      interior: <meshStandardMaterial color="#2A211A" roughness={0.9} metalness={0.05} />,
      counter: (
        <meshStandardMaterial color="#E6E0D3" roughness={0.18} metalness={0.95} envMapIntensity={1.8} />
      ),
    }),
    []
  )
}

/** Fully dressed truck wheel: tyre, tread, polished rim, lug nuts. */
function Wheel({ position }: { position: [number, number, number] }) {
  const tread = useDisposable(createTreadTexture)
  return (
    <group position={position}>
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.3, 48, 1]} />
        <meshStandardMaterial
          color="#191512"
          roughness={0.96}
          metalness={0.02}
          map={tread}
          bumpMap={tread}
          bumpScale={0.02}
        />
      </mesh>
      {[0.15, -0.15].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.383, 0.05, 14, 48]} />
          <meshStandardMaterial color="#161310" roughness={0.95} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.265, 0.265, 0.285, 40, 1]} />
        <meshStandardMaterial color="#CFC8B9" roughness={0.26} metalness={0.92} envMapIntensity={1.6} />
      </mesh>
      {[0.146, -0.146].map((x) => (
        <mesh key={`ring${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.252, 0.018, 10, 44]} />
          <meshStandardMaterial color="#F2ECDF" roughness={0.12} metalness={1} envMapIntensity={2} />
        </mesh>
      ))}
      <mesh position={[0.153, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.05, 28]} />
        <meshStandardMaterial color="#B9B2A4" roughness={0.3} metalness={0.9} />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh
            key={`nut${i}`}
            position={[0.158, Math.cos(a) * 0.165, Math.sin(a) * 0.165]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.019, 0.019, 0.032, 6]} />
            <meshStandardMaterial color="#EDE7D9" roughness={0.18} metalness={1} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Half torus fender arch hugging a wheel. */
function WheelArch({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} rotation={[0, Math.PI / 2, 0]} castShadow>
      <torusGeometry args={[0.56, 0.06, 12, 40, Math.PI]} />
      <meshStandardMaterial color={IVORY} roughness={0.34} metalness={0.06} />
    </mesh>
  )
}

export function FoodTruck({
  reducedMotion,
  showSteam = !reducedMotion,
}: {
  reducedMotion: boolean
  showSteam?: boolean
}) {
  const mats = useTruckMaterials()

  const sideSign = useDisposable(() =>
    createSignTexture({
      title: 'S R FOOD COURT',
      subtitle: 'MORNING TIFFINS · VELGATOOR',
      bg: '#191613',
      fg: '#FBF6EA',
      accent: BRASS,
      subtitleColor: '#93C5FD',
      width: 1024,
      height: 218,
      titleSize: 76,
      subSize: 26,
    })
  )
  const endSign = useDisposable(() =>
    createSignTexture({
      title: 'S R',
      subtitle: 'FOOD COURT',
      bg: '#191613',
      fg: '#FBF6EA',
      accent: BRASS,
      subtitleColor: '#93C5FD',
      width: 512,
      height: 256,
      titleSize: 120,
      subSize: 34,
    })
  )
  const roofSignSide = useDisposable(() =>
    createSignTexture({
      title: 'S R FOOD COURT',
      subtitle: 'TIFFIN TRUCK · SH 7',
      bg: '#1D1915',
      fg: '#FFEFC9',
      accent: '#3B82F6',
      subtitleColor: '#BFDBFE',
      width: 1024,
      height: 192,
      titleSize: 74,
      subSize: 26,
    })
  )
  const awningStripe = useDisposable(() => createStripeTexture(9))
  const valanceAlpha = useDisposable(() => createValanceAlpha(9))

  const roofSignMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: endSign, emissiveMap: endSign, emissive: '#FFFFFF', emissiveIntensity: 0.5, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ map: endSign, emissiveMap: endSign, emissive: '#FFFFFF', emissiveIntensity: 0.5, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: '#2A241D', roughness: 0.5, metalness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: '#2A241D', roughness: 0.5, metalness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: roofSignSide, emissiveMap: roofSignSide, emissive: '#FFFFFF', emissiveIntensity: 0.55, roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ map: roofSignSide, emissiveMap: roofSignSide, emissive: '#FFFFFF', emissiveIntensity: 0.55, roughness: 0.45 }),
    ],
    [endSign, roofSignSide]
  )
  useEffect(() => () => roofSignMaterials.forEach((m) => m.dispose()), [roofSignMaterials])

  const hoarding = useDisposable(() =>
    createSignTexture({
      title: 'TIFFINS',
      subtitle: 'IDLI · DOSA · VADA · 6 AM',
      bg: '#F7F1E3',
      fg: '#191613',
      accent: BRASS,
      subtitleColor: '#8A4A17',
      width: 512,
      height: 384,
      titleSize: 84,
      subSize: 26,
    })
  )

  return (
    <group position={[0, -0.45, 0]}>
      {/* Platform: polished limestone with a brass inlay */}
      <mesh position={[0, -0.025, 0]} receiveShadow>
        <cylinderGeometry args={[4.9, 4.96, 0.05, 80]} />
        <meshStandardMaterial color="#CFC5B2" roughness={0.82} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.22, 4.27, 96]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.62, 2.66, 96]} />
        <meshStandardMaterial color="#C9C1B0" roughness={0.6} metalness={0.2} />
      </mesh>

      <group position={[0, 0.03, 0]}>
        {/* Chassis rails and cross members */}
        {[0.72, -0.72].map((x) => (
          <mesh key={x} position={[x, 0.44, -0.5]} castShadow>
            <boxGeometry args={[0.1, 0.16, 4.1]} />
            <meshStandardMaterial color="#2B2520" roughness={0.7} metalness={0.35} />
          </mesh>
        ))}
        {[-1.9, -0.7, 0.4, 1.35].map((z) => (
          <mesh key={z} position={[0, 0.44, z]}>
            <boxGeometry args={[1.46, 0.09, 0.09]} />
            <meshStandardMaterial color="#2B2520" roughness={0.7} metalness={0.35} />
          </mesh>
        ))}
        {/* Fuel tank + exhaust */}
        <mesh position={[-0.76, 0.52, 0.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.62, 24]} />
          {mats.steel}
        </mesh>
        <mesh position={[0.82, 0.42, -1.95]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.5, 14]} />
          {mats.charcoal}
        </mesh>

        {/* Wheels */}
        <Wheel position={[0.99, 0.42, 1.44]} />
        <Wheel position={[-0.99, 0.42, 1.44]} />
        <Wheel position={[0.99, 0.42, -1.28]} />
        <Wheel position={[-0.99, 0.42, -1.28]} />
        <WheelArch position={[1.01, 0.46, 1.44]} />
        <WheelArch position={[-1.01, 0.46, 1.44]} />
        <WheelArch position={[1.01, 0.46, -1.28]} />
        <WheelArch position={[-1.01, 0.46, -1.28]} />

        {/* Mud flaps */}
        {[1.01, -1.01].map((x) => (
          <mesh key={`flap${x}`} position={[x, 0.26, -1.72]} castShadow>
            <boxGeometry args={[0.03, 0.28, 0.34]} />
            {mats.charcoalSoft}
          </mesh>
        ))}

        {/* ---- Cab ---- */}
        <RoundedBox args={[1.94, 0.64, 1.62]} radius={0.12} smoothness={4} position={[0, 0.82, 1.5]} castShadow receiveShadow>
          {mats.ivoryPanel}
        </RoundedBox>
        <RoundedBox args={[1.88, 0.9, 1.4]} radius={0.16} smoothness={4} position={[0, 1.56, 1.52]} castShadow receiveShadow>
          {mats.ivory}
        </RoundedBox>
        <RoundedBox args={[1.68, 0.08, 1.26]} radius={0.03} smoothness={3} position={[0, 1.99, 1.46]} castShadow>
          {mats.ivoryPanel}
        </RoundedBox>

        {/* Windshield + pillars + wipers */}
        <mesh position={[0, 1.7, 2.225]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[1.42, 0.5, 0.02]} />
          {mats.glass}
        </mesh>
        {[
          { pos: [0, 1.95, 2.218] as [number, number, number], size: [1.44, 0.032, 0.05] as [number, number, number] },
          { pos: [0, 1.45, 2.238] as [number, number, number], size: [1.44, 0.032, 0.05] as [number, number, number] },
        ].map((trim, i) => (
          <mesh key={`wtrim${i}`} position={trim.pos} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={trim.size} />
            {mats.chrome}
          </mesh>
        ))}
        {[0.75, -0.75].map((x) => (
          <mesh key={`pillar${x}`} position={[x, 1.68, 2.22]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.1, 0.6, 0.06]} />
            {mats.ivoryPanel}
          </mesh>
        ))}
        {[0.3, -0.3].map((x, i) => (
          <mesh key={`wiper${i}`} position={[x, 1.44, 2.245]} rotation={[0.16, 0, x > 0 ? -0.22 : 0.22]}>
            <boxGeometry args={[0.42, 0.018, 0.022]} />
            {mats.charcoal}
          </mesh>
        ))}

        {/* Side glass, seams and handles */}
        {[0.945, -0.945].map((x) => (
          <group key={`door${x}`}>
            <mesh position={[x, 1.62, 1.5]}>
              <boxGeometry args={[0.018, 0.48, 0.76]} />
              {mats.glass}
            </mesh>
            {[1.87, 1.36].map((y) => (
              <mesh key={`winTrim${y}`} position={[x * 1.002, y, 1.5]}>
                <boxGeometry args={[0.026, 0.03, 0.8]} />
                {mats.chrome}
              </mesh>
            ))}
            <mesh position={[x * 1.001, 1.06, 1.3]}>
              <boxGeometry args={[0.012, 0.86, 0.012]} />
              {mats.charcoalSoft}
            </mesh>
            <mesh position={[x * 1.001, 1.06, 1.98]}>
              <boxGeometry args={[0.012, 0.86, 0.012]} />
              {mats.charcoalSoft}
            </mesh>
            <mesh position={[x * 1.005, 1.28, 1.2]}>
              <boxGeometry args={[0.03, 0.05, 0.2]} />
              {mats.chrome}
            </mesh>
            <mesh position={[x * 1.0, 0.5, 1.5]}>
              <boxGeometry args={[0.24, 0.04, 0.5]} />
              {mats.charcoal}
            </mesh>
          </group>
        ))}

        {/* Mirrors on arms */}
        {[1, -1].map((side) => (
          <group key={`mirror${side}`}>
            <mesh position={[side * 1.02, 1.62, 1.98]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 0.26, 10]} />
              {mats.chrome}
            </mesh>
            <RoundedBox args={[0.08, 0.3, 0.16]} radius={0.03} smoothness={3} position={[side * 1.17, 1.62, 1.98]} castShadow>
              {mats.charcoal}
            </RoundedBox>
          </group>
        ))}

        {/* Front face: grille, lamps, bumper, plate */}
        <RoundedBox args={[1.05, 0.34, 0.06]} radius={0.02} position={[0, 1.0, 2.32]} castShadow>
          {mats.charcoal}
        </RoundedBox>
        {[-0.09, -0.03, 0.03, 0.09].map((dy) => (
          <mesh key={`slat${dy}`} position={[0, 1.0 + dy, 2.355]}>
            <boxGeometry args={[0.94, 0.012, 0.012]} />
            {mats.chrome}
          </mesh>
        ))}
        {[-0.66, 0.66].map((x) => (
          <group key={`lamp${x}`}>
            <mesh position={[x, 1.03, 2.33]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 32]} />
              <meshPhysicalMaterial
                color="#FFFDF4"
                emissive="#FFF2D2"
                emissiveIntensity={2.2}
                roughness={0.12}
                clearcoat={1}
                metalness={0.1}
              />
            </mesh>
            <mesh position={[x, 1.03, 2.3]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.143, 0.015, 8, 32]} />
              {mats.chrome}
            </mesh>
            <mesh position={[x + (x > 0 ? 0.23 : -0.23), 1.03, 2.33]}>
              <boxGeometry args={[0.06, 0.09, 0.04]} />
              <meshStandardMaterial color="#E89A2C" emissive="#B96C10" emissiveIntensity={0.5} roughness={0.35} />
            </mesh>
          </group>
        ))}
        <RoundedBox args={[2.02, 0.24, 0.24]} radius={0.05} smoothness={3} position={[0, 0.66, 2.3]} castShadow>
          {mats.charcoal}
        </RoundedBox>
        <mesh position={[0, 0.7, 2.43]}>
          <boxGeometry args={[1.9, 0.05, 0.02]} />
          {mats.chrome}
        </mesh>
        {[-0.55, 0.55].map((x) => (
          <mesh key={`fog${x}`} position={[x, 0.6, 2.43]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 20]} />
            <meshStandardMaterial color="#FFF1C6" emissive="#FFD98D" emissiveIntensity={0.9} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 0.66, 2.44]}>
          <boxGeometry args={[0.44, 0.14, 0.02]} />
          <meshStandardMaterial color="#F3EDDD" roughness={0.5} />
        </mesh>

        {/* ---- Kitchen body ---- */}
        <RoundedBox args={[2.06, 0.66, 3.12]} radius={0.06} smoothness={3} position={[0, 0.79, -0.56]} castShadow receiveShadow>
          {mats.charcoal}
        </RoundedBox>
        <RoundedBox args={[2.04, 1.26, 3.12]} radius={0.08} smoothness={4} position={[0, 1.72, -0.56]} castShadow receiveShadow>
          {mats.ivory}
        </RoundedBox>
        <RoundedBox args={[2.08, 0.075, 3.14]} radius={0.02} smoothness={3} position={[0, 1.08, -0.56]} castShadow>
          {mats.brass}
        </RoundedBox>
        <RoundedBox args={[2.08, 0.12, 3.14]} radius={0.04} smoothness={3} position={[0, 2.42, -0.56]} castShadow>
          {mats.ivoryPanel}
        </RoundedBox>

        {/* Panel seams + rivets on both long sides */}
        {[1.03, -1.03].map((x) => (
          <group key={`panel${x}`}>
            {[-1.86, -0.7, 0.46].map((z) => (
              <mesh key={z} position={[x, 1.72, z]}>
                <boxGeometry args={[0.012, 1.22, 0.012]} />
                {mats.charcoalSoft}
              </mesh>
            ))}
            {[-1.86, -0.7, 0.46].map((z) =>
              [1.22, 1.72, 2.22].map((y) => (
                <mesh key={`rivet${z}-${y}`} position={[x * 1.005, y, z + 0.05]}>
                  <sphereGeometry args={[0.013, 8, 8]} />
                  {mats.brass}
                </mesh>
              ))
            )}
          </group>
        ))}

        {/* Branding panels */}
        <mesh position={[-1.032, 1.78, -0.56]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.5, 0.62]} />
          <meshStandardMaterial map={sideSign} roughness={0.5} metalness={0.05} />
        </mesh>

        {/* ---- Serving hatch (right side) ---- */}
        <mesh position={[1.035, 1.86, -0.62]}>
          <boxGeometry args={[0.02, 0.94, 2.34]} />
          {mats.charcoal}
        </mesh>
        <mesh position={[0.82, 1.86, -0.62]}>
          <boxGeometry args={[0.02, 0.94, 2.34]} />
          {mats.interior}
        </mesh>
        <mesh position={[0.925, 2.3, -0.62]}>
          <boxGeometry args={[0.26, 0.03, 2.3]} />
          {mats.charcoalSoft}
        </mesh>
        <mesh position={[0.925, 1.4, -0.62]}>
          <boxGeometry args={[0.26, 0.03, 2.3]} />
          {mats.charcoalSoft}
        </mesh>
        {/* Warm backing so the hatch never reads as a black hole */}
        <mesh position={[0.833, 1.86, -0.62]}>
          <boxGeometry args={[0.015, 0.88, 2.28]} />
          <meshStandardMaterial
            color="#F3D9B0"
            emissive="#FFC879"
            emissiveIntensity={0.55}
            roughness={0.75}
          />
        </mesh>
        {[-1.76, 0.52].map((z) => (
          <mesh key={`hatchSide${z}`} position={[0.93, 1.86, z]}>
            <boxGeometry args={[0.21, 0.9, 0.02]} />
            {mats.interior}
          </mesh>
        ))}
        {/* Steel edge around the opening */}
        <mesh position={[1.19, 2.318, -0.62]}>
          <boxGeometry args={[0.04, 0.028, 2.36]} />
          {mats.steel}
        </mesh>
        {[-1.79, 0.55].map((z) => (
          <mesh key={`hatchPost${z}`} position={[1.18, 1.87, z]}>
            <boxGeometry args={[0.04, 0.86, 0.03]} />
            {mats.steel}
          </mesh>
        ))}

        {/* Interior shelving stocked with vessels */}
        {[1.68, 1.98].map((y) => (
          <mesh key={`shelf${y}`} position={[0.905, y, -0.62]} receiveShadow>
            <boxGeometry args={[0.2, 0.02, 2.26]} />
            {mats.steel}
          </mesh>
        ))}
        {[-1.5, -0.95, 0.2].map((z, i) => (
          <group key={`vessel${z}`} position={[0.9, 2.06, z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.13, 0.11, 0.16, 24]} />
              {mats.steel}
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <sphereGeometry args={[0.13, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              {mats.steel}
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              {mats.brass}
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
              {mats.brass}
            </mesh>
            {i === 0 && (
              <mesh position={[0, 0.29, 0]}>
                <sphereGeometry args={[0.02, 8, 8]} />
                {mats.brass}
              </mesh>
            )}
          </group>
        ))}
        {[-1.15, -0.45].map((z) => (
          <group key={`stack${z}`} position={[0.92, 1.72, z]}>
            {[0, 0.1, 0.2].map((dy) => (
              <mesh key={dy} position={[0, dy, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.152, 0.09, 28]} />
                <meshStandardMaterial color="#E4DED1" roughness={0.22} metalness={0.9} />
              </mesh>
            ))}
            <mesh position={[0, 0.27, 0]}>
              <cylinderGeometry args={[0.145, 0.155, 0.05, 28]} />
              {mats.steel}
            </mesh>
          </group>
        ))}

        {/* Hanging strip light under the awning */}
        <mesh position={[0.98, 2.26, -0.62]}>
          <boxGeometry args={[0.06, 0.04, 2.16]} />
          {mats.warmGlow}
        </mesh>

        {/* Serving counter with rolled steel lip */}
        <RoundedBox args={[0.52, 0.07, 2.44]} radius={0.02} smoothness={3} position={[1.16, 1.44, -0.62]} castShadow receiveShadow>
          {mats.counter}
        </RoundedBox>
        <mesh position={[1.4, 1.45, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 2.44, 20]} />
          {mats.chrome}
        </mesh>
        {[-1.55, 0.3].map((z) => (
          <mesh key={`strut${z}`} position={[1.14, 1.22, z]} rotation={[0, 0, -0.6]}>
            <boxGeometry args={[0.03, 0.4, 0.03]} />
            {mats.charcoal}
          </mesh>
        ))}

        {/* Sliding glass panel + rail */}
        <mesh position={[1.04, 2.02, -1.5]}>
          <boxGeometry args={[0.02, 0.48, 0.86]} />
          {mats.glass}
        </mesh>
        <mesh position={[1.04, 2.26, -0.62]}>
          <boxGeometry args={[0.04, 0.03, 2.3]} />
          {mats.chrome}
        </mesh>

        {/* Counter props: tawa, dosa, chutney bowls, ladle */}
        <group position={[1.17, 1.485, -0.92]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.25, 0.245, 0.035, 40]} />
            <meshStandardMaterial color="#1B1713" roughness={0.52} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.25, 0.014, 8, 40]} />
            {mats.brass}
          </mesh>
          <mesh position={[0.02, 0.05, 0.02]} rotation={[0.12, 0.5, Math.PI / 1.9]} castShadow>
            <coneGeometry args={[0.075, 0.36, 32, 1, true]} />
            <meshStandardMaterial color="#DA8C25" roughness={0.32} metalness={0.06} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <mesh position={[1.17, 1.47, -0.22]} castShadow>
          <cylinderGeometry args={[0.1, 0.085, 0.09, 28]} />
          {mats.brass}
        </mesh>
        <mesh position={[1.17, 1.52, -0.22]}>
          <cylinderGeometry args={[0.088, 0.088, 0.012, 28]} />
          <meshStandardMaterial color="#C1401D" roughness={0.42} />
        </mesh>
        <mesh position={[1.18, 1.47, 0.05]} castShadow>
          <cylinderGeometry args={[0.085, 0.072, 0.085, 24]} />
          {mats.steel}
        </mesh>
        <mesh position={[1.18, 1.515, 0.05]}>
          <cylinderGeometry args={[0.074, 0.074, 0.01, 24]} />
          <meshStandardMaterial color="#C79F6B" roughness={0.58} />
        </mesh>
        <mesh position={[1.24, 1.6, 0.34]} rotation={[0.3, 0, 0.5]}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 10]} />
          {mats.chrome}
        </mesh>

        {/* Awning: striped canvas, scalloped valance, brass struts */}
        <group position={[1.06, 2.4, -0.56]} rotation={[0, 0, -0.16]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.95, 0.018, 2.6]} />
            <meshStandardMaterial map={awningStripe} roughness={0.86} metalness={0.02} />
          </mesh>
          {[-0.63, 0.63].map((z) => (
            <mesh key={`hem${z}`} position={[0, -0.011, z]}>
              <boxGeometry args={[0.95, 0.026, 0.026]} />
              {mats.brass}
            </mesh>
          ))}
        </group>
        {/* Scalloped hem hangs vertically from the awning's outer edge */}
        <mesh position={[1.985, 2.14, -0.56]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <planeGeometry args={[2.6, 0.22]} />
          <meshStandardMaterial
            map={awningStripe}
            alphaMap={valanceAlpha}
            transparent
            alphaTest={0.42}
            side={THREE.DoubleSide}
            roughness={0.88}
          />
        </mesh>
        {[-1.8, 0.62].map((z) => (
          <mesh key={`awning-strut${z}`} position={[1.7, 1.83, z]} rotation={[0, 0, -0.6]}>
            <cylinderGeometry args={[0.015, 0.015, 1.0, 12]} />
            {mats.brass}
          </mesh>
        ))}

        {/* Menu card standing on the counter */}
        <mesh position={[1.3, 1.53, -1.52]} rotation={[0, Math.PI / 2, 0.14]}>
          <planeGeometry args={[0.34, 0.26]} />
          <meshStandardMaterial map={hoarding} roughness={0.55} side={THREE.DoubleSide} />
        </mesh>

        {/* ---- Roof ---- */}
        <mesh position={[0, 2.72, -0.56]} material={roofSignMaterials} castShadow>
          <boxGeometry args={[0.92, 0.44, 2.3]} />
        </mesh>
        {[-0.56].map((z) => (
          <mesh key={`cap${z}`} position={[0, 2.95, z]}>
            <boxGeometry args={[0.96, 0.05, 2.34]} />
            {mats.charcoal}
          </mesh>
        ))}
        <mesh position={[-0.58, 2.5, 1.1]} castShadow>
          <cylinderGeometry args={[0.14, 0.17, 0.24, 28]} />
          {mats.steel}
        </mesh>
        <mesh position={[-0.58, 2.63, 1.1]}>
          <cylinderGeometry args={[0.185, 0.185, 0.03, 28]} />
          {mats.brass}
        </mesh>
        <mesh position={[-0.62, 2.5, -1.62]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.3, 28]} />
          {mats.steel}
        </mesh>
        <mesh position={[-0.62, 2.67, -1.62]}>
          <cylinderGeometry args={[0.2, 0.2, 0.03, 28]} />
          {mats.brass}
        </mesh>
        {[-1.9, 0.9].map((z) => (
          <mesh key={`rail${z}`} position={[0, 2.49, z]}>
            <boxGeometry args={[2.0, 0.04, 0.04]} />
            {mats.chrome}
          </mesh>
        ))}

        {/* ---- Rear doors ---- */}
        {[-0.26, 0.26].map((x) => (
          <group key={`rear${x}`}>
            <RoundedBox args={[1.0, 1.86, 0.06]} radius={0.03} smoothness={3} position={[x, 1.62, -2.16]} castShadow>
              {mats.ivoryPanel}
            </RoundedBox>
            {[0.9, 1.62, 2.32].map((y) => (
              <mesh key={y} position={[x + (x > 0 ? -0.46 : 0.46), y, -2.2]}>
                <boxGeometry args={[0.08, 0.05, 0.03]} />
                {mats.brass}
              </mesh>
            ))}
            <mesh position={[x + (x > 0 ? -0.4 : 0.4), 1.5, -2.21]}>
              <boxGeometry args={[0.04, 0.24, 0.03]} />
              {mats.chrome}
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.62, -2.155]}>
          <boxGeometry args={[0.02, 1.86, 0.05]} />
          {mats.charcoalSoft}
        </mesh>
        {[-0.72, 0.72].map((x) => (
          <group key={`tail${x}`} position={[x, 0.62, -2.2]}>
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.22, 0.05]} />
              <meshStandardMaterial color="#B3251A" emissive="#8E1C12" emissiveIntensity={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.14, 0.005]}>
              <boxGeometry args={[0.16, 0.06, 0.04]} />
              <meshStandardMaterial color="#D98A26" emissive="#C07515" emissiveIntensity={0.5} roughness={0.45} />
            </mesh>
          </group>
        ))}
        <RoundedBox args={[1.9, 0.1, 0.2]} radius={0.03} position={[0, 0.46, -2.24]} castShadow>
          {mats.charcoal}
        </RoundedBox>

        {showSteam && (
          <>
            <SteamParticles origin={[0.94, 2.0, -1.15]} count={9} spread={0.16} height={0.62} speed={0.4} size={0.03} />
            <SteamParticles origin={[-0.62, 2.8, -1.62]} count={11} spread={0.16} height={0.9} speed={0.34} size={0.032} />
            <SteamParticles origin={[1.2, 1.62, -0.92]} count={7} spread={0.14} height={0.55} speed={0.36} size={0.024} />
          </>
        )}
      </group>
    </group>
  )
}
