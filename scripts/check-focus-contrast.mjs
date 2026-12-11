#!/usr/bin/env node
// WCAG 2.2 AA (1.4.11) needs 3:1 between a focus indicator and the surface it
// is drawn on. This reads the palette and the components so a recolour cannot
// silently drop a ring below that again.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const MIN_RATIO = 3

const read = (p) => readFileSync(join(ROOT, p), 'utf8')

function tailwindColors() {
  const src = read('tailwind.config.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  const colors = {}
  const block = src.match(/colors:\s*\{([\s\S]*?)\n      \},/)
  if (!block) throw new Error('Could not find the colors block in tailwind.config.js')
  const body = block[1]
  for (const m of body.matchAll(/(\w+):\s*\{\s*([\s\S]*?)\}/g)) {
    const inner = {}
    for (const c of m[2].matchAll(/(\w+):\s*'(#[0-9a-fA-F]{3,8})'/g)) inner[c[1]] = c[2]
    colors[m[1]] = inner
  }
  for (const m of body.matchAll(/(\w+):\s*'(#[0-9a-fA-F]{3,8})'/g)) colors[m[1]] = m[2]
  return colors
}

function cssVars() {
  const vars = {}
  for (const m of read('src/index.css').matchAll(/--([\w-]+):\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/g)) {
    vars[m[1]] = `hsl(${m[2]} ${m[3]}% ${m[4]}%)`
  }
  return vars
}

const VARS = cssVars()
const COLORS = tailwindColors()

function hslToHex(h, s, l) {
  s /= 100
  l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const to = (x) => Math.round(x * 255).toString(16).padStart(2, '0')
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`
}

function hslVarToHex(value) {
  const m = value.match(/hsl\(([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\)/)
  return m ? hslToHex(+m[1], +m[2], +m[3]) : value
}

function hexToRgba(hex, alpha) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: alpha }
}

function resolveToken(token) {
  if (!token) return null
  if (token.startsWith('#')) return hexToRgba(token, 1)
  if (token === 'white') return hexToRgba('#ffffff', 1)
  if (token === 'black') return hexToRgba('#000000', 1)
  if (token === 'transparent') return hexToRgba('#000000', 0)
  if (VARS[token]) return hexToRgba(hslVarToHex(VARS[token]), 1)
  const [name, sub] = token.split('-')
  const entry = COLORS[name]
  if (typeof entry === 'string') return hexToRgba(entry, 1)
  if (entry && sub && entry[sub]) return hexToRgba(entry[sub], 1)
  if (entry && entry.DEFAULT) return hexToRgba(entry.DEFAULT, 1)
  return null
}

function colourFromClass(suffix) {
  const raw = suffix.match(/^\[(.+)\]$/)?.[1] ?? suffix
  const [token, alpha] = raw.split('/')
  const base = resolveToken(token)
  if (!base) return null
  let a = alpha === undefined ? base.a : Number(alpha.replace(/[[\]]/g, ''))
  if (a > 1) a /= 100
  return { ...base, a }
}

function over(top, bottom) {
  const a = top.a + bottom.a * (1 - top.a)
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 }
  const mix = (k) => (top[k] * top.a + bottom[k] * bottom.a * (1 - top.a)) / a
  return { r: mix('r'), g: mix('g'), b: mix('b'), a }
}

function composite(layers) {
  const bottom = layers.find((l) => l.a === 1) ?? { ...(resolveToken('background') ?? hexToRgba('#ffffff', 1)) }
  let acc = bottom
  for (const layer of layers.slice(layers.indexOf(layers.find((l) => l.a === 1)) + 1)) acc = over(layer, acc)
  if (!layers.some((l) => l.a === 1)) for (const layer of [...layers].reverse()) acc = over(layer, acc)
  return acc
}

function luminance({ r, g, b }) {
  const ch = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
}

function contrast(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`

// --- source scan -----------------------------------------------------------

function sourceFiles(dir = 'src') {
  const out = []
  for (const entry of readdirSync(join(ROOT, dir))) {
    const rel = join(dir, entry)
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...sourceFiles(rel))
    else if (/\.tsx?$/.test(entry)) out.push(rel)
  }
  return out
}

const BG_CLASS = /(?<![:\w-])bg-(\[#[0-9a-fA-F]{3,8}\]|[a-z]+(?:-[\w.]+)?(?:\/(?:[\d.]+|\[[\d.]+\]))?)/g
const RING_CLASS = /(?<![:\w-])focus-visible:ring-(?!offset-)(\[#[0-9a-fA-F]{3,8}\]|[a-z]+(?:-[\w.]+)?)/g

function classValue(text, from) {
  let i = from
  while (/\s/.test(text[i] ?? '')) i++
  if (text[i] === '"' || text[i] === "'" || text[i] === '`') {
    const quote = text[i]
    let j = i + 1
    while (j < text.length && text[j] !== quote) j += text[j] === '\\' ? 2 : 1
    return { value: text.slice(i + 1, j), end: j + 1 }
  }
  if (text[i] === '{') {
    let depth = 0
    let j = i
    let quote = null
    while (j < text.length) {
      const c = text[j]
      if (quote) {
        if (c === '\\') { j += 2; continue }
        if (c === quote) quote = null
        j++
        continue
      }
      if (c === '"' || c === "'" || c === '`') { quote = c; j++; continue }
      if (c === '{') depth++
      else if (c === '}' && --depth === 0) break
      j++
    }
    return { value: text.slice(i + 1, j), end: j + 1 }
  }
  return { value: '', end: i }
}

// Walks JSX and keeps the ancestor className of every element, so a ring can be
// measured against the background it is really painted on.
function elements(text) {
  const found = []
  const stack = []
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (c === '\n') { i++; continue }
    if (c === '/' && text[i + 1] === '/') { const e = text.indexOf('\n', i); i = e === -1 ? text.length : e; continue }
    if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); i = e === -1 ? text.length : e + 2; continue }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1
      i = j + 1
      continue
    }
    if (c !== '<') { i++; continue }

    let j = i + 1
    const closing = text[j] === '/'
    if (closing) j++
    let depth = 0
    let quote = null
    while (j < text.length) {
      const d = text[j]
      if (quote) {
        if (d === '\\') { j += 2; continue }
        if (d === quote) quote = null
        j++
        continue
      }
      if (d === '"' || d === "'" || d === '`') { quote = d; j++; continue }
      if (d === '{') depth++
      else if (d === '}') depth--
      else if (d === '>' && depth === 0) break
      j++
    }
    if (j >= text.length) break
    const tag = text.slice(i, j + 1)
    const selfClosing = /\/>$/.test(tag) || tag === '<>'

    if (closing) {
      if (tag === '</>') stack.pop()
      else stack.pop()
      i = j + 1
      continue
    }
    // `useMemo<Foo>(` and friends are generics, not elements.
    const after = text.slice(j + 1).match(/^\s*(.)/)?.[1]
    const name = tag.match(/^<\s*([A-Za-z][\w.:-]*)/)?.[1] ?? ''
    if (!/[/=>"'`]/.test(tag.slice(1 + name.length)) && after === '(') { i = j + 1; continue }

    const classAt = tag.match(/\bclassName\s*=/)
    const className = classAt ? classValue(tag, classAt.index + classAt[0].length).value : ''
    const node = { name, className, start: i, ancestors: stack.slice() }
    found.push(node)
    if (!selfClosing) stack.push(node)
    i = j + 1
  }
  return found
}

const lineAt = (text, offset) => text.slice(0, offset).split('\n').length

const findings = []
const unresolved = []
const pageBackground = resolveToken('background') ?? hexToRgba('#ffffff', 1)

for (const file of sourceFiles()) {
  const text = read(file)
  for (const node of elements(text)) {
    const rings = [...node.className.matchAll(RING_CLASS)]
    if (!rings.length) continue
    if (/ring-offset-(?!\d)/.test(node.className)) continue // drawn on the offset colour, not the surface

    const ancestorLayers = []
    for (const ancestor of [...node.ancestors].reverse()) {
      const bgs = [...ancestor.className.matchAll(BG_CLASS)].map((m) => colourFromClass(m[1])).filter(Boolean)
      if (!bgs.length) continue
      ancestorLayers.unshift(...bgs)
      if (bgs.some((b) => b.a === 1)) break
    }
    if (!ancestorLayers.some((l) => l.a === 1)) ancestorLayers.unshift(pageBackground)

    const own = [...node.className.matchAll(BG_CLASS)].map((m) => colourFromClass(m[1])).filter(Boolean)
    const surfaces = own.length ? own.map((bg) => composite([...ancestorLayers, bg])) : [composite(ancestorLayers)]

    const ringColours = []
    for (const m of rings) {
      const ring = colourFromClass(m[1])
      if (!ring) { unresolved.push(`${file}:${lineAt(text, node.start)} focus-visible:ring-${m[1]}`); continue }
      ringColours.push(ring)
    }
    if (!ringColours.length) continue

    // Tailwind classes here can be conditional (a pill is dark only when
    // selected), so a surface state passes when any ring on the element does.
    for (const surface of surfaces) {
      const best = ringColours
        .map((ring) => ({ ring, ratio: contrast(ring, surface) }))
        .sort((a, b) => b.ratio - a.ratio)[0]
      findings.push({
        where: `${file}:${lineAt(text, node.start)}`,
        ring: hex(best.ring),
        surface: hex(surface),
        ratio: best.ratio,
      })
    }
  }
}

// Hiding the browser outline is only allowed when the element draws its own
// indicator, otherwise tabbing to it leaves no trace (WCAG 2.2 AA 2.4.7).
const HAS_RING = /(?<![:\w-])focus-visible:ring-(?!offset-)/
const HAS_OUTLINE = /(?<![:\w-])focus-visible:outline-(?!none)/
const invisible = []
for (const file of sourceFiles()) {
  const text = read(file)
  for (const node of elements(text)) {
    if (!/(?<![:\w-])focus-visible:outline-none/.test(node.className)) continue
    if (HAS_RING.test(node.className) || HAS_OUTLINE.test(node.className)) continue
    invisible.push(`${file}:${lineAt(text, node.start)}`)
  }
}

if (unresolved.length) {
  console.error('Could not resolve a ring colour:')
  unresolved.forEach((u) => console.error(`  ${u}`))
  process.exit(1)
}
if (invisible.length) {
  console.error('These remove the focus outline without drawing an indicator:')
  invisible.forEach((w) => console.error(`  ${w}`))
  process.exit(1)
}
if (!findings.length) {
  console.error('No focus-visible ring classes found; the scan is not looking at the right files.')
  process.exit(1)
}

const failures = findings.filter((f) => f.ratio < MIN_RATIO)
for (const f of findings.sort((a, b) => a.ratio - b.ratio)) {
  console.log(`${f.ratio.toFixed(2)}:1  ${f.ring} on ${f.surface}  ${f.where}`)
}
if (failures.length) {
  console.error(`\n${failures.length} of ${findings.length} focus rings are below ${MIN_RATIO}:1 (WCAG 2.2 AA 1.4.11).`)
  process.exit(1)
}
console.log(`\nAll ${findings.length} focus rings across ${new Set(findings.map((f) => f.where)).size} elements meet ${MIN_RATIO}:1.`)
