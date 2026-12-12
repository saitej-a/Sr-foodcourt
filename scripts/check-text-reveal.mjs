#!/usr/bin/env node
/**
 * SplitText rewrites an element's innerHTML and revert() restores the copy it
 * captured. React still holds the old text nodes after that, so a heading that
 * changes text (language toggle) keeps the previous words unless React remounts
 * the element. TextReveal must give its lines-mode element a key from the text.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'src/components/motion/TextReveal.tsx'), 'utf8')

const findings = []
const fail = (line, message) => findings.push(`src/components/motion/TextReveal.tsx:${line} ${message}`)
const lines = source.split('\n')
const lineOf = (needle) => {
  const index = lines.findIndex((line) => line.includes(needle))
  return index === -1 ? 0 : index + 1
}

const splits = source.includes('SplitText.create')
if (!splits) {
  fail(lineOf('SplitText'), 'TextReveal no longer splits text; this check needs reviewing')
}

// The element React renders must be keyed by the text it displays, so a text
// change remounts the node instead of patching nodes SplitText moved away.
const propsAt = source.indexOf('return createElement(')
if (propsAt === -1) {
  fail(lineOf('return createElement'), 'cannot find the createElement call to inspect')
} else {
  const props = source.slice(propsAt, source.indexOf('\n  )', propsAt))
  const keyLine = props.match(/^\s*key:.*$/m)
  if (!keyLine) {
    fail(lineOf('return createElement'), 'element split by SplitText has no key, so new text is reverted to the old text')
  } else if (!/textKey/.test(keyLine[0])) {
    fail(lineOf('return createElement'), `element key must come from textKey, found "${keyLine[0].trim()}"`)
  } else if (!/mode === 'lines'/.test(keyLine[0])) {
    fail(lineOf('return createElement'), 'key must apply to the lines mode, the only mode SplitText rewrites')
  }
}

// revert() puts the captured html back; a text change must remount first.
const depsLine = lines.find((line) => line.includes('}, [') && line.includes('textKey'))
if (!depsLine) {
  fail(lineOf('textKey'), 'the split effect must rerun when textKey changes')
}

if (findings.length > 0) {
  console.error(findings.join('\n'))
  console.error(`\n${findings.length} finding(s): text split with SplitText must be remounted by React when it changes.`)
  process.exit(1)
}

console.log('TextReveal remounts split text when the words change.')
