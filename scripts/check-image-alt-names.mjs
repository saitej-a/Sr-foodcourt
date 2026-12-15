#!/usr/bin/env node
// Fails when an <img> inside a <button>/<a> repeats that control's visible
// label in its alt text: browsers concatenate both into one accessible name,
// so a screen reader says "Tomato Chutney Tomato Chutney ...". A picture whose
// words are already next to it is decorative and belongs with alt="".
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const CONTROLS = new Set(['button', 'a'])

function tsxFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return tsxFiles(path)
    return entry.name.endsWith('.tsx') ? [path] : []
  })
}

// Index just past the `>` that closes the tag starting at `start`.
function tagEnd(src, start) {
  let i = start
  let quote = null
  let depth = 0
  while (i < src.length) {
    const ch = src[i]
    if (quote) {
      if (ch === '\\') { i += 2; continue }
      if (ch === quote) quote = null
    } else if (ch === '"' || ch === "'" || ch === '`') quote = ch
    else if (ch === '{') depth++
    else if (ch === '}') depth--
    else if (ch === '>' && depth === 0) return i + 1
    i++
  }
  return -1
}

function altValue(tag) {
  const match = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([\s\S]*?)\})/.exec(tag)
  if (!match) return ''
  if (match[1] !== undefined) return match[1]
  if (match[2] !== undefined) return match[2]
  const expr = (match[3] ?? '').trim()
  return expr === "''" || expr === '""' || expr === '``' ? '' : expr
}

const offenders = []
let imagesSeen = 0
for (const file of tsxFiles('src')) {
  const src = readFileSync(file, 'utf8')
  const lineAt = (index) => src.slice(0, index).split('\n').length
  const stack = []
  let i = 0
  while (i < src.length) {
    const ch = src[i]
    if (ch !== '<') { i++; continue }
    // A tag needs a name right after `<`; comparisons such as `index < 3` do not qualify.
    const closing = src[i + 1] === '/'
    const nameStart = closing ? i + 2 : i + 1
    const name = /^[A-Za-z][\w.-]*/.exec(src.slice(nameStart, nameStart + 40))?.[0]
    if (!name) { i++; continue }
    const end = tagEnd(src, i)
    if (end === -1) break
    if (closing) {
      const at = stack.lastIndexOf(name)
      if (at !== -1) stack.length = at
      i = end
      continue
    }
    const tag = src.slice(i, end)
    const selfClosing = /\/\s*>$/.test(tag)
    if (name === 'img') {
      imagesSeen++
      if (stack.some((el) => CONTROLS.has(el))) {
        const alt = altValue(tag)
        if (alt) {
          const control = [...stack].reverse().find((el) => CONTROLS.has(el))
          offenders.push({ file, line: lineAt(i), alt, control })
        }
      }
    }
    if (!selfClosing) stack.push(name)
    i = end
  }
}

if (offenders.length) {
  console.error('Images inside a button or link repeat the control label in alt:')
  for (const o of offenders) {
    console.error(`  ${o.file}:${o.line}  <${o.control}> img alt="${o.alt}"  -> use alt=""`)
  }
  console.error(`\n${offenders.length} offender(s).`)
  process.exit(1)
}

if (!imagesSeen) {
  console.error('image-alt-names: no <img> found in src/ - the scan is broken, not clean.')
  process.exit(1)
}

console.log(`image-alt-names: ok (${imagesSeen} images scanned)`)
