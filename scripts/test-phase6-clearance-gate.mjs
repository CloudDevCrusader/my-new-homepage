#!/usr/bin/env node
// Negative harness for the real Phase 6 bash gate. Run after a fresh static
// build; this script intentionally changes only the real clearance inventory.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const INVENTORY = path.join(ROOT, 'importer/client-clearance.json')
const OUTPUT = path.join(ROOT, '.output/public')

function requireFreshOutput() {
  const required = [
    'en.html',
    'de.html',
    'en/cv.html',
    'de/cv.html',
    'en/impressum.html',
    'de/impressum.html',
    'en/datenschutz.html',
    'de/datenschutz.html',
  ]
  for (const relative of required) {
    if (!fs.existsSync(path.join(OUTPUT, relative))) {
      throw new Error(`fresh .output/public build required: missing ${relative}`)
    }
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

const original = fs.readFileSync(INVENTORY)
const originalInventory = JSON.parse(original.toString('utf8'))
if (!Array.isArray(originalInventory.entries) || originalInventory.entries.length === 0) {
  throw new Error('original clearance inventory has no entries')
}

const pending = clone(originalInventory)
for (const entry of pending.entries) {
  entry.decision = 'pending'
  entry.evidence = null
  entry.decisionDate = null
  entry.ownerInitials = null
}
const invalidState = clone(pending)
invalidState.entries[0].decision = 'remove'

function restoreOriginal() {
  fs.writeFileSync(INVENTORY, original)
  const restored = fs.readFileSync(INVENTORY)
  if (!restored.equals(original)) throw new Error('clearance inventory was not restored byte-identically')
}

function runCase(name, fixture, expectedMarker) {
  fs.writeFileSync(INVENTORY, `${JSON.stringify(fixture, null, 2)}\n`)
  try {
    const result = spawnSync('bash', ['scripts/check-phase6.sh'], {
      cwd: ROOT,
      encoding: 'utf8',
    })
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
    if (result.error) throw result.error
    if (result.status === 0) throw new Error(`${name}: Phase 6 gate unexpectedly passed`)
    if (!output.includes(expectedMarker)) {
      throw new Error(`${name}: expected marker ${JSON.stringify(expectedMarker)}; output:\n${output}`)
    }
    console.log(`ok: ${name} state rejected by the real Phase 6 gate`)
  }
  finally {
    restoreOriginal()
  }
}

try {
  requireFreshOutput()
  runCase('pending', pending, 'pending clearance blocked')
  runCase('invalid', invalidState, 'invalid clearance decision')
}
finally {
  restoreOriginal()
}

console.log('ok: original clearance inventory restored byte-identically')
