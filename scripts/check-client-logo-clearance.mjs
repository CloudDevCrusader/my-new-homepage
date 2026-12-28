#!/usr/bin/env node
// Fail-closed validation for the exact eight Phase 11 Key Client logos.
// The inventory records review scope; it never grants permission by itself.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_INVENTORY = 'importer/client-clearance.json'
const DEFAULT_CHECKLIST = '.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md'
const EXPECTED = [
  { id: 'ritter-sport', name: 'Ritter Sport', logo: '/notion/ritter-sport.webp' },
  { id: 'zermatt', name: 'Zermatt', logo: '/notion/zermatt.jpeg' },
  { id: 'daimler', name: 'Daimler', logo: '/notion/daimler.jpeg' },
  { id: 'porsche', name: 'Porsche', logo: '/notion/porsche.webp' },
  { id: 'landeshauptstadt-stuttgart-logo', name: 'Landeshauptstadt Stuttgart', logo: '/notion/landeshauptstadt-stuttgart-logo.jpeg' },
  { id: 'kornwestheim', name: 'Stadt Kornwestheim', logo: '/notion/kornwestheim.jpg' },
  { id: 'kaercher', name: 'Kärcher', logo: '/notion/kaercher.webp' },
  { id: 'dnb', name: 'Deutsche Nationalbibliothek', logo: '/notion/dnb.webp' },
]
const DECISION_LABELS = ['Approve', 'Remove', 'Anonymize']

class ClearanceFailure extends Error {
  constructor(kind, message) {
    super(message)
    this.kind = kind
  }
}

function invalid(message) {
  throw new ClearanceFailure('invalid', message)
}

function parseArgs(argv) {
  let inventory = DEFAULT_INVENTORY
  let checklist = DEFAULT_CHECKLIST
  let expectPending = false
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--inventory' || arg === '--checklist') {
      const value = argv[i + 1]
      if (!value) throw new Error(`${arg} requires a path`)
      if (arg === '--inventory') inventory = value
      else checklist = value
      i += 1
    }
    else if (arg === '--expect-pending') {
      expectPending = true
    }
    else {
      throw new Error(`unknown argument: ${arg}`)
    }
  }
  return {
    inventory: path.resolve(ROOT, inventory),
    checklist: path.resolve(ROOT, checklist),
    expectPending,
  }
}

function checkboxStates(line) {
  return [...line.matchAll(/\[([ xX])\]\s*([^[]+)/g)].map(match => ({
    checked: match[1].toLowerCase() === 'x',
    label: match[2].trim(),
  }))
}

function tableCells(line) {
  const trimmed = line.trim()
  if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return null
  return trimmed.slice(1, -1).split('|').map(cell => cell.trim())
}

function readChecklistRows(checklistPath) {
  const lines = fs.readFileSync(checklistPath, 'utf8').split(/\r?\n/)
  const start = lines.findIndex(line => /^### 2\.0 Key Client Logo Public-Display Clearance/.test(line))
  if (start < 0) invalid('checklist is missing the Phase 11 eight-logo subsection')
  let end = lines.length
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^### 2\.1 /.test(lines[i]) || /^## 3\./.test(lines[i])) {
      end = i
      break
    }
  }
  const rows = lines.slice(start + 1, end)
    .map(tableCells)
    .filter((cells) => {
      if (!cells || cells.length < 6) return false
      if (cells[0] === 'ID' || /^-+$/.test(cells[0])) return false
      return true
    })
  if (rows.length !== EXPECTED.length) {
    invalid(`checklist must contain exactly eight logo rows, found ${rows.length}`)
  }
  return rows.map((cells, index) => {
    const expected = EXPECTED[index]
    if (cells[0] !== expected.id || cells[1] !== expected.name || cells[2] !== expected.logo) {
      invalid(`checklist row ${index + 1} does not match the exact ${expected.id} inventory entry`)
    }
    if (!cells[3]?.includes('content/en/profile/profile.md') || !cells[3]?.includes(`clients: ${expected.id}`)
      || !cells[4]?.includes('content/de/profile/profile.md') || !cells[4]?.includes(`clients: ${expected.id}`)) {
      invalid(`checklist row ${expected.id} must reference both EN and DE profile client entries`)
    }
    const states = checkboxStates(cells.at(-1) ?? '')
    if (states.length !== DECISION_LABELS.length
      || DECISION_LABELS.some(label => !states.some(state => state.label === label))) {
      invalid(`checklist row ${expected.id} must retain Approve, Remove, and Anonymize checkboxes`)
    }
    return {
      id: expected.id,
      checked: states.filter(state => state.checked).map(state => state.label),
    }
  })
}

function validateInventory(inventory) {
  if (!inventory || inventory.version !== 1 || !Array.isArray(inventory.entries)) {
    invalid('inventory must be a version 1 object with an entries array')
  }
  if (inventory.entries.length !== EXPECTED.length) {
    invalid(`inventory must contain exactly eight entries, found ${inventory.entries.length}`)
  }
  const ids = new Set()
  inventory.entries.forEach((entry, index) => {
    const expected = EXPECTED[index]
    if (!entry || typeof entry !== 'object') invalid(`inventory entry ${index + 1} is not an object`)
    if (entry.id !== expected.id || entry.name !== expected.name || entry.logo !== expected.logo) {
      invalid(`inventory entry ${index + 1} does not match the exact ${expected.id} tuple`)
    }
    if (ids.has(entry.id)) invalid(`duplicate inventory id: ${entry.id}`)
    ids.add(entry.id)
    for (const field of ['decision', 'evidence', 'decisionDate', 'ownerInitials']) {
      if (!Object.prototype.hasOwnProperty.call(entry, field)) invalid(`${entry.id}: missing ${field}`)
    }
  })
  return inventory.entries
}

function meaningful(value) {
  return typeof value === 'string' && value.trim().length > 0
    && !/^_+$/.test(value.trim()) && value.trim() !== 'YYYY-MM-DD'
}

function validateProfiles() {
  for (const locale of ['en', 'de']) {
    const profilePath = path.join(ROOT, 'content', locale, 'profile', 'profile.md')
    let parsed
    try {
      parsed = matter(fs.readFileSync(profilePath, 'utf8'))
    }
    catch (error) {
      invalid(`${locale} profile could not be read: ${error.message}`)
    }
    const clients = parsed.data?.clients
    if (!Array.isArray(clients) || clients.length !== EXPECTED.length) {
      invalid(`${locale} profile must contain exactly eight clients`)
    }
    clients.forEach((client, index) => {
      const expected = EXPECTED[index]
      if (!client || client.id !== expected.id || client.name !== expected.name || client.logo !== expected.logo) {
        invalid(`${locale} profile clients[${index}] differs from the exact approved inventory`)
      }
    })
  }
}

function validateAssets() {
  for (const directory of ['public/notion', '.output/public/notion']) {
    for (const expected of EXPECTED) {
      const asset = path.join(ROOT, directory, path.posix.basename(expected.logo))
      try {
        if (!fs.statSync(asset).isFile()) invalid(`${directory}/${path.posix.basename(expected.logo)} is not a file`)
      }
      catch {
        invalid(`missing required logo asset: ${directory}/${path.posix.basename(expected.logo)}`)
      }
    }
  }
}

function run() {
  const args = parseArgs(process.argv.slice(2))
  let inventory
  try {
    inventory = JSON.parse(fs.readFileSync(args.inventory, 'utf8'))
  }
  catch (error) {
    invalid(`inventory could not be read: ${error.message}`)
  }
  const entries = validateInventory(inventory)
  const rows = readChecklistRows(args.checklist)
  const decisions = new Set(entries.map(entry => entry.decision))
  if ([...decisions].some(decision => decision !== 'pending' && decision !== 'approve-public-advertising')) {
    invalid('inventory contains a remove, anonymize, or otherwise invalid clearance decision')
  }
  const pending = entries.filter(entry => entry.decision === 'pending')
  const approved = entries.filter(entry => entry.decision === 'approve-public-advertising')
  if (pending.length > 0 && approved.length > 0) invalid('inventory mixes pending and approved entries')

  if (pending.length === EXPECTED.length) {
    for (const entry of entries) {
      if (entry.evidence !== null || entry.decisionDate !== null || entry.ownerInitials !== null) {
        invalid(`${entry.id}: pending entries must have null approval metadata`)
      }
    }
    for (const row of rows) {
      if (row.checked.length !== 0) invalid(`${row.id}: pending inventory cannot have a checked checklist decision`)
    }
    return { kind: 'pending' }
  }

  if (approved.length !== EXPECTED.length) invalid('inventory does not contain eight explicit approval decisions')
  for (const entry of entries) {
    if (!meaningful(entry.evidence) || !meaningful(entry.decisionDate) || !meaningful(entry.ownerInitials)) {
      invalid(`${entry.id}: approval requires non-empty evidence, decisionDate, and ownerInitials`)
    }
  }
  for (const row of rows) {
    if (row.checked.length !== 1 || row.checked[0] !== 'Approve') {
      invalid(`${row.id}: checklist must have exactly one checked Approve matching the inventory`)
    }
  }
  validateProfiles()
  validateAssets()
  return { kind: 'approved' }
}

let outcome
try {
  outcome = run()
  if (outcome.kind === 'pending' && !parseArgs(process.argv.slice(2)).expectPending) {
    console.error('pending clearance blocked')
    process.exitCode = 1
  }
  else if (outcome.kind === 'pending') {
    console.log('pending clearance blocked')
  }
  else {
    if (parseArgs(process.argv.slice(2)).expectPending) invalid('--expect-pending requires the intended all-pending inventory')
    console.log('client logo clearance validated: exact eight approved clients and assets')
  }
}
catch (error) {
  if (error instanceof ClearanceFailure) {
    console.error(`invalid clearance decision: ${error.message}`)
  }
  else {
    console.error(`invalid clearance decision: ${error instanceof Error ? error.message : String(error)}`)
  }
  process.exitCode = 1
}
