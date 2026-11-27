import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface SteamParticlesProps {
  origin?: [number, number, number]
  count?: number
  spread?: number
  height?: number
  speed?: number
  size?: number
}

export function SteamParticles({
  origin = [0, 0, 0],
  count = 24,
  spread = 0.24,
  height = 1.05,
  speed = 0.42,
  size = 0.06,
}: SteamParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      phase: i / count + Math.random() * 0.2,
      offsetX: (Math.random() - 0.5) * spread,
      offsetZ: (Math.random() - 0.5) * spread,
      driftFreq: 1.2 + Math.random() * 1.4,
      driftAmp: 0.035 + Math.random() * 0.045,
      scaleBase: 0.65 + Math.random() * 0.6,
    }))
  }, [count, spread])

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    const t = clock.getElapsedTime()

    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const progress = (t * speed + s.phase) % 1
      const y = origin[1] + progress * height
      const x =
        origin[0] + s.offsetX + Math.sin(t * s.driftFreq + i) * s.driftAmp * (0.4 + progress)
      const z =
        origin[2] +
        s.offsetZ +
        Math.cos(t * s.driftFreq + i * 0.7) * s.driftAmp * (0.4 + progress)

      const envelope = Math.sin(progress * Math.PI)
      const scale = size * s.scaleBase * envelope * (0.7 + progress * 0.85)

      dummy.position.set(x, y, z)
      dummy.scale.setScalar(Math.max(0.001, scale))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshStandardMaterial
        color="#FFFFFF"
        transparent
        opacity={0.35}
        depthWrite={false}
        roughness={1}
      />
    </instancedMesh>
  )
}
