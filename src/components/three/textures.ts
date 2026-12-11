import * as THREE from 'three'

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  return { canvas, ctx }
}

function toTexture(
  canvas: HTMLCanvasElement,
  { repeat = [1, 1], srgb = true }: { repeat?: [number, number]; srgb?: boolean } = {}
) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat[0], repeat[1])
  tex.anisotropy = 8
  return tex
}

/** Deterministic value noise so every render of the model looks the same. */
function noise2(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

function smoothNoise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = noise2(xi, yi)
  const b = noise2(xi + 1, yi)
  const c = noise2(xi, yi + 1)
  const d = noise2(xi + 1, yi + 1)
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
}

export interface SignSpec {
  title: string
  subtitle?: string
  bg: string
  fg: string
  accent?: string
  subtitleColor?: string
  width?: number
  height?: number
  titleSize?: number
  subSize?: number
  accentRule?: boolean
}

/** Painted lightbox / panel artwork: brand name, brass rule, tagline. */
export function createSignTexture({
  title,
  subtitle,
  bg,
  fg,
  accent = '#C8831A',
  subtitleColor = '#E8B458',
  width = 1024,
  height = 256,
  titleSize = 68,
  subSize = 30,
  accentRule = true,
}: SignSpec) {
  const { canvas, ctx } = makeCanvas(width, height)
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const gradient = ctx.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, bg)
  gradient.addColorStop(1, bg)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  // Inset painted border
  ctx.strokeStyle = accent
  ctx.lineWidth = width * 0.008
  ctx.strokeRect(width * 0.018, height * 0.055, width * 0.964, height * 0.89)

  // Paper/fabric tooth so the panel is not a flat fill
  ctx.globalAlpha = 0.05
  for (let i = 0; i < 2600; i += 1) {
    const x = Math.random() * width
    const y = Math.random() * height
    ctx.fillStyle = Math.random() > 0.5 ? '#000' : '#fff'
    ctx.fillRect(x, y, 1.4, 1.4)
  }
  ctx.globalAlpha = 1

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const titleY = subtitle ? height * 0.4 : height * 0.5
  ctx.fillStyle = fg
  ctx.font = `800 ${titleSize}px "Bricolage Grotesque", "Public Sans", Arial, Helvetica, sans-serif`
  const titleWidth = Math.min(ctx.measureText(title).width, width * 0.82)
  const titleScale = titleWidth > 0 ? Math.min(1, (width * 0.82) / ctx.measureText(title).width) : 1
  ctx.save()
  ctx.translate(width / 2, titleY)
  ctx.scale(titleScale, 1)
  ctx.fillText(title, 0, 0, width * 0.82)
  ctx.restore()

  if (accentRule) {
    const ruleWidth = Math.min(width * 0.42, 380)
    ctx.fillStyle = accent
    ctx.fillRect((width - ruleWidth) / 2, titleY + titleSize * 0.62, ruleWidth, Math.max(2, height * 0.012))
  }

  if (subtitle) {
    ctx.fillStyle = subtitleColor
    ctx.font = `700 ${subSize}px "JetBrains Mono", "Courier New", monospace`
    ctx.save()
    ctx.translate(width / 2, height * 0.76)
    const subWidth = ctx.measureText(subtitle).width
    const subScale = subWidth > width * 0.84 ? (width * 0.84) / subWidth : 1
    ctx.scale(subScale, 1)
    ctx.fillText(subtitle, 0, 0)
    ctx.restore()
  }

  return toTexture(canvas)
}

/** Awning canvas: woven cotton with terracotta and cream bands. */
export function createStripeTexture(bands = 8) {
  const { canvas, ctx } = makeCanvas(512, 512)
  if (!ctx) return new THREE.CanvasTexture(canvas)
  const bandHeight = 512 / bands
  for (let i = 0; i < bands; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#8F4230' : '#EFE3CE'
    ctx.fillRect(0, i * bandHeight, 512, bandHeight)
  }
  // shade toward the hem so the cloth reads as hanging in light
  const shade = ctx.createLinearGradient(0, 0, 0, 512)
  shade.addColorStop(0, 'rgba(0,0,0,0)')
  shade.addColorStop(1, 'rgba(30,14,6,0.18)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 512, 512)
  // weave
  ctx.globalAlpha = 0.06
  for (let x = 0; x < 512; x += 3) {
    ctx.fillStyle = '#000'
    ctx.fillRect(x, 0, 1, 512)
  }
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, y, 512, 1)
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, { repeat: [1, 1] })
}

/** Alpha mask giving the awning valance its scalloped hem. */
export function createValanceAlpha(scallops = 9) {
  const { canvas, ctx } = makeCanvas(1024, 256)
  if (!ctx) return new THREE.CanvasTexture(canvas)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 1024, 150)
  const scallopWidth = 1024 / scallops
  for (let i = 0; i < scallops; i += 1) {
    ctx.beginPath()
    ctx.arc(scallopWidth * (i + 0.5), 150, scallopWidth * 0.5, 0, Math.PI)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

/** Fresh banana leaf: midrib, radial veins and soft mottling. */
export function createBananaLeafTexture() {
  const size = 1024
  const { canvas, ctx } = makeCanvas(size, size)
  if (!ctx) return new THREE.CanvasTexture(canvas)
  const c = size / 2

  const grad = ctx.createRadialGradient(c, c, 40, c, c, c)
  grad.addColorStop(0, '#3E6A44')
  grad.addColorStop(0.55, '#2E5033')
  grad.addColorStop(1, '#1E3A26')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // mottling
  for (let i = 0; i < 2600; i += 1) {
    const a = Math.random() * Math.PI * 2
    const r = Math.random() * c
    const x = c + Math.cos(a) * r
    const y = c + Math.sin(a) * r
    const v = smoothNoise(x * 0.02, y * 0.02)
    ctx.fillStyle = v > 0.55 ? 'rgba(130,175,120,0.07)' : 'rgba(8,34,14,0.09)'
    ctx.fillRect(x, y, 4, 4)
  }

  // veins fanning from the midrib
  ctx.strokeStyle = 'rgba(150,190,130,0.12)'
  for (let i = 0; i < 44; i += 1) {
    const angle = (i / 44) * Math.PI * 2
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(c + Math.cos(angle) * 22, c + Math.sin(angle) * 22)
    ctx.quadraticCurveTo(
      c + Math.cos(angle + 0.06) * c * 0.5,
      c + Math.sin(angle + 0.06) * c * 0.5,
      c + Math.cos(angle) * c * 0.92,
      c + Math.sin(angle) * c * 0.92
    )
    ctx.stroke()
  }

  // midrib
  ctx.strokeStyle = 'rgba(170,200,140,0.22)'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(c, 14)
  ctx.lineTo(c, size - 14)
  ctx.stroke()

  return toTexture(canvas)
}

export interface FoodSurfaceSpec {
  base: string
  shade: string
  highlight: string
  poreCount?: number
  poreSize?: number
  grain?: number
  speckle?: string
  speckleCount?: number
  cracks?: boolean
}

/**
 * Returns a color map plus a bump map for a cooked food surface:
 * pores for steamed batter, blistering for fried dough, grain for crepes.
 */
export function createFoodSurface({
  base,
  shade,
  highlight,
  poreCount = 320,
  poreSize = 3,
  grain = 0.35,
  speckle,
  speckleCount = 120,
  cracks = false,
}: FoodSurfaceSpec) {
  const size = 512
  const colorCanvas = makeCanvas(size, size)
  const bumpCanvas = makeCanvas(size, size)
  const ctx = colorCanvas.ctx
  const bump = bumpCanvas.ctx
  if (!ctx || !bump) {
    const fallbackMap = new THREE.CanvasTexture(colorCanvas.canvas)
    const fallbackBump = new THREE.CanvasTexture(bumpCanvas.canvas)
    return {
      map: fallbackMap,
      bumpMap: fallbackBump,
      dispose: () => {
        fallbackMap.dispose()
        fallbackBump.dispose()
      },
    }
  }

  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  bump.fillStyle = '#808080'
  bump.fillRect(0, 0, size, size)

  // broad tonal variation
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const v = smoothNoise(x * 0.012, y * 0.012)
      ctx.globalAlpha = 0.12 * grain + v * 0.08
      ctx.fillStyle = v > 0.5 ? highlight : shade
      ctx.fillRect(x, y, 4, 4)
    }
  }
  ctx.globalAlpha = 1

  // pores / blisters
  for (let i = 0; i < poreCount; i += 1) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = poreSize * (0.4 + Math.random())
    ctx.beginPath()
    ctx.fillStyle = Math.random() > 0.45 ? shade : highlight
    ctx.globalAlpha = 0.22 + Math.random() * 0.25
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    bump.beginPath()
    bump.fillStyle = Math.random() > 0.5 ? '#5c5c5c' : '#a2a2a2'
    bump.arc(x, y, r, 0, Math.PI * 2)
    bump.fill()
  }
  ctx.globalAlpha = 1

  if (cracks) {
    ctx.strokeStyle = shade
    bump.strokeStyle = '#4a4a4a'
    for (let i = 0; i < 26; i += 1) {
      let x = Math.random() * size
      let y = Math.random() * size
      ctx.globalAlpha = 0.35
      bump.globalAlpha = 0.6
      ctx.lineWidth = 1.5
      bump.lineWidth = 2
      ctx.beginPath()
      bump.beginPath()
      ctx.moveTo(x, y)
      bump.moveTo(x, y)
      for (let s = 0; s < 6; s += 1) {
        x += (Math.random() - 0.5) * 40
        y += (Math.random() - 0.5) * 40
        ctx.lineTo(x, y)
        bump.lineTo(x, y)
      }
      ctx.stroke()
      bump.stroke()
    }
    ctx.globalAlpha = 1
    bump.globalAlpha = 1
  }

  if (speckle) {
    ctx.fillStyle = speckle
    for (let i = 0; i < speckleCount; i += 1) {
      ctx.globalAlpha = 0.5 + Math.random() * 0.4
      const r = 1 + Math.random() * 2.4
      ctx.beginPath()
      ctx.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  const map = toTexture(colorCanvas.canvas, { repeat: [1, 1] })
  const bumpMap = toTexture(bumpCanvas.canvas, { repeat: [1, 1], srgb: false })
  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose()
      bumpMap.dispose()
    },
  }
}

/** Treaded rubber for the tyres: dark base with siped bands. */
export function createTreadTexture() {
  const { canvas, ctx } = makeCanvas(256, 256)
  if (!ctx) return new THREE.CanvasTexture(canvas)
  ctx.fillStyle = '#171412'
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = '#0d0b0a'
  for (let i = 0; i < 256; i += 16) {
    ctx.fillRect(i, 0, 7, 256)
  }
  for (let i = 0; i < 256; i += 32) {
    ctx.fillStyle = '#221d1a'
    ctx.fillRect(0, i, 256, 3)
  }
  return toTexture(canvas, { repeat: [6, 1] })
}
