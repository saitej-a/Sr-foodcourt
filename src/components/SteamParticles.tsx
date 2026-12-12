import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface SteamParticlesProps {
  origin?: [number, number, number]
  count?: number
  spread?: number
  height?: number
  speed?: number
  size?: number
}

/** Soft radial falloff used as the vapor sprite. */
function useSteamTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) return new THREE.CanvasTexture(canvas)
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
    grad.addColorStop(0, 'rgba(255,255,255,0.95)')
    grad.addColorStop(0.45, 'rgba(255,255,255,0.35)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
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
  const texture = useSteamTexture()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const invalidate = useThree((state) => state.invalidate)

  const seeds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      phase: i / count + Math.random() * 0.2,
      offsetX: (Math.random() - 0.5) * spread,
      offsetZ: (Math.random() - 0.5) * spread,
      driftFreq: 1.2 + Math.random() * 1.4,
      driftAmp: 0.035 + Math.random() * 0.045,
      scaleBase: 0.65 + Math.random() * 0.6,
      spin: Math.random() * Math.PI * 2,
    }))
  }, [count, spread])

  useFrame(({ clock, camera }) => {
    const mesh = meshRef.current
    if (!mesh) return
    invalidate()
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
      const scale = size * s.scaleBase * envelope * (0.8 + progress * 1.3)

      dummy.position.set(x, y, z)
      dummy.lookAt(camera.position)
      dummy.rotateZ(s.spin)
      dummy.scale.setScalar(Math.max(0.001, scale))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        color="#FFF7EC"
        transparent
        opacity={0.42}
        depthWrite={false}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  )
}
