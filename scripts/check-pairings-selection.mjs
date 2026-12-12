import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const accompanimentIds = ['tomato', 'allam', 'groundnut', 'karampodi']

let resolveSelectedPairings
try {
  ;({ resolveSelectedPairings } = await import(path.join(root, 'src/lib/pairings.ts')))
} catch (error) {
  console.error(
    `A cleared accompaniment selection must survive a reload, but src/lib/pairings.ts cannot be loaded: ${error.message}`
  )
  process.exit(1)
}

const cases = [
  {
    name: 'no stored value falls back to the house defaults',
    stored: null,
    expected: ['tomato', 'karampodi'],
  },
  {
    name: 'a cleared selection stays cleared after a reload',
    stored: [],
    expected: [],
  },
  {
    name: 'a remembered selection is kept',
    stored: ['allam'],
    expected: ['allam'],
  },
  {
    name: 'ids removed by the tomato chutney change migrate to the defaults',
    stored: ['coconut', 'sambar'],
    expected: ['tomato', 'karampodi'],
  },
  {
    name: 'a partly removed selection keeps the ids that still exist',
    stored: ['allam', 'coconut'],
    expected: ['allam'],
  },
  {
    name: 'corrupt storage falls back to the defaults',
    stored: 'allam',
    expected: ['tomato', 'karampodi'],
  },
]

const failures = []
for (const testCase of cases) {
  const actual = resolveSelectedPairings(testCase.stored, accompanimentIds)
  if (JSON.stringify(actual) !== JSON.stringify(testCase.expected)) {
    failures.push(
      `${testCase.name}: stored ${JSON.stringify(testCase.stored)} gave ${JSON.stringify(actual)}, expected ${JSON.stringify(testCase.expected)}`
    )
  }
}

const storeSource = await readFile(path.join(root, 'src/context/StoreContext.tsx'), 'utf8')
if (!/resolveSelectedPairings\(/.test(storeSource)) {
  failures.push('StoreContext must load the selection through resolveSelectedPairings')
}
if (/return stored\.length > 0 \? stored : /.test(storeSource)) {
  failures.push('StoreContext still refills an empty stored selection with the defaults inline')
}

if (failures.length) {
  for (const failure of failures) console.error(`- ${failure}`)
  console.error(`${failures.length} finding(s): a cleared accompaniment selection is not preserved.`)
  process.exit(1)
}

console.log('Accompaniment selection resolves correctly: cleared stays cleared, legacy ids migrate.')
