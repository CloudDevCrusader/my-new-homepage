#!/usr/bin/env node
// Read-only validation of every pre-existing Phase 6 owner/legal sign-off row.
// This script never changes the checklist or infers a human decision.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_CHECKLIST = '.planning/phases/06-cv-legal-publish-gate/PUBLISH-CHECKLIST.md'
const errors = []

function blocked(message) {
  errors.push(message)
}

function parseArgs(argv) {
  let checklist = DEFAULT_CHECKLIST
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--checklist') {
      const value = argv[i + 1]
      if (!value) throw new Error('--checklist requires a path')
      checklist = value
      i += 1
    }
    else {
      throw new Error(`unknown argument: ${arg}`)
    }
  }
  return path.resolve(ROOT, checklist)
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

function tableRows(lines, predicate = () => true) {
  return lines.map(tableCells).filter((cells) => {
    return cells && predicate(cells)
  })
}

function validateDecisionRow(cells, key, labels) {
  const states = checkboxStates(cells.join(' | '))
  const actualLabels = states.map(state => state.label)
  if (states.length !== labels.length || labels.some(label => !actualLabels.includes(label))) {
    blocked(`${key}: expected exactly one each of ${labels.join(', ')}`)
    return
  }
  const checked = states.filter(state => state.checked)
  if (checked.length !== 1) {
    blocked(`${key}: expected exactly one checked decision, found ${checked.length}`)
  }
}

function validateResolvedBullets(lines, prefix, count) {
  const bullets = lines.filter(line => /^\s*[-*]\s+\[([ xX])\]/.test(line))
  if (bullets.length !== count) {
    blocked(`${prefix}: expected ${count} owner sign-off rows, found ${bullets.length}`)
  }
  bullets.forEach((line, index) => {
    const states = checkboxStates(line)
    if (states.length !== 1 || !states[0].checked) {
      blocked(`${prefix}.${index + 1}: owner sign-off is unresolved or ambiguous`)
    }
  })
}

function fieldValue(lines, label) {
  const line = lines.find(candidate => candidate.includes(`**${label}:**`))
  if (!line) return ''
  const match = line.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*(.*)$`))
  return match?.[1]?.trim() ?? ''
}

function cleanField(value) {
  return value.replace(/[`\s]/g, '')
}

try {
  const checklistPath = parseArgs(process.argv.slice(2))
  const text = fs.readFileSync(checklistPath, 'utf8')
  const lines = text.split(/\r?\n/)

  function scope(startPattern, endPattern) {
    const start = lines.findIndex(line => startPattern.test(line))
    if (start < 0) {
      blocked(`missing checklist section matching ${startPattern}`)
      return []
    }
    let end = lines.length
    if (endPattern) {
      const found = lines.findIndex((line, index) => index > start && endPattern.test(line))
      if (found >= 0) end = found
      else blocked(`missing section boundary matching ${endPattern} after ${startPattern}`)
    }
    return lines.slice(start + 1, end)
  }

  // pii.1-pii.4: the four PII owner sign-off checkboxes.
  validateResolvedBullets(scope(/^### Owner Sign-Off — PII Review/, /^---$/), 'pii', 4)

  // employer.0-employer.8: preserve the existing table order and decisions.
  const employerRows = tableRows(
    scope(/^### 2\.1 Employers/, /^### 2\.2 /),
    cells => /^\d+$/.test(cells[0] ?? '') && (cells[1] ?? '').includes('.md'),
  )
  if (employerRows.length !== 9) blocked(`employer: expected 9 rows, found ${employerRows.length}`)
  employerRows.forEach((cells, index) => {
    if (Number(cells[0]) !== index) blocked(`employer.${index}: row order changed`)
    validateDecisionRow(cells, `employer.${index}`, ['Approve', 'Remove', 'Anonymize'])
  })

  // project.0-project.7: company/client project rows.
  const projectRows = tableRows(
    scope(/^### 2\.2 Company/, /^### 2\.3 /),
    cells => /^\d+$/.test(cells[0] ?? '') && (cells[1] ?? '').includes('.md'),
  )
  if (projectRows.length !== 8) blocked(`project: expected 8 rows, found ${projectRows.length}`)
  projectRows.forEach((cells, index) => {
    if (Number(cells[0]) !== index) blocked(`project.${index}: row order changed`)
    validateDecisionRow(cells, `project.${index}`, ['Approve', 'Remove', 'Anonymize'])
  })

  // personal.0-personal.3: personal projects and certification badges.
  const personalRows = tableRows(
    scope(/^### 2\.3 Personal/, /^### Owner Sign-Off — NDA/),
    cells => ['Personal', 'Certifications'].includes(cells[0] ?? ''),
  )
  if (personalRows.length !== 4) blocked(`personal: expected 4 rows, found ${personalRows.length}`)
  personalRows.forEach((cells, index) => {
    validateDecisionRow(cells, `personal.${index}`, ['Approve', 'Remove'])
  })

  // nda.1-nda.3: the three NDA/media owner sign-off checkboxes.
  validateResolvedBullets(scope(/^### Owner Sign-Off — NDA & Media Clearance/, /^---$/), 'nda', 3)

  // legal.1-legal.11: each existing legal placeholder has one sign-off state.
  const legalRows = tableRows(
    scope(/^## 3\./, /^### Pre-Launch Zero-Placeholder/),
    cells => /^\d+$/.test(cells[0] ?? '') && (cells[1] ?? '').replace(/[`]/g, '').startsWith('legal.'),
  )
  if (legalRows.length !== 11) blocked(`legal: expected 11 rows, found ${legalRows.length}`)
  legalRows.forEach((cells, index) => {
    if (Number(cells[0]) !== index + 1) blocked(`legal.${index + 1}: row order changed`)
    validateDecisionRow(cells, `legal.${index + 1}`, [checkboxStates(cells.at(-1) ?? '')[0]?.label ?? ''])
  })

  // legal-signoff.1-legal-signoff.3: legal-page owner checkboxes.
  validateResolvedBullets(scope(/^### Owner Sign-Off — Legal Pages/, /^---$/), 'legal-signoff', 3)

  // notion-export: exactly one option, consistently selected in both places,
  // with a real decision date and owner initials/signature.
  const notionScope = scope(/^## 4\./, /^## 5\./)
  const decisionHeading = notionScope.findIndex(line => /^### Owner Decision Sign-Off/.test(line))
  if (decisionHeading < 0) blocked('notion-export: missing Owner Decision Sign-Off section')
  const optionList = decisionHeading >= 0 ? notionScope.slice(0, decisionHeading) : notionScope
  const selected = decisionHeading >= 0 ? notionScope.slice(decisionHeading) : []
  function optionChoices(scopeLines, label) {
    const choices = scopeLines.flatMap(line => checkboxStates(line)
      .map(state => ({ ...state, option: state.label.match(/Option ([AB])\b/)?.[1] }))
      .filter(state => state.option))
    if (choices.length !== 2 || !['A', 'B'].every(option => choices.some(choice => choice.option === option))) {
      blocked(`notion-export ${label}: expected both Option A and Option B checkboxes`)
      return null
    }
    const checked = choices.filter(choice => choice.checked)
    if (checked.length !== 1) {
      blocked(`notion-export ${label}: expected exactly one checked option, found ${checked.length}`)
      return null
    }
    return checked[0].option
  }
  const listOption = optionChoices(optionList, 'option list')
  const selectedOption = optionChoices(selected, 'Selected Option field')
  if (listOption && selectedOption && listOption !== selectedOption) {
    blocked('notion-export: Option A/B selection conflicts between option list and Selected Option field')
  }
  const decisionDate = cleanField(fieldValue(notionScope, 'Decision Date'))
  if (!/^\d{4}-\d{2}-\d{2}$/.test(decisionDate)) blocked('notion-export: Decision Date is missing or not YYYY-MM-DD')
  const notionSignature = cleanField(fieldValue(notionScope, 'Owner Initials / Signature')).replace(/_+/g, '')
  if (!notionSignature) blocked('notion-export: Owner Initials / Signature is missing')

  // technical.1-technical.11: every existing verification row must be Passed.
  const technicalScope = scope(/^## 5\./, /^### Final Owner Go-Live Sign-Off/)
  const technicalRows = tableRows(technicalScope, (cells) => {
    return cells.length >= 3 && cells[0] !== 'Check' && checkboxStates(cells.at(-1) ?? '').length > 0
  })
  if (technicalRows.length !== 11) blocked(`technical: expected 11 rows, found ${technicalRows.length}`)
  technicalRows.forEach((cells, index) => {
    const states = checkboxStates(cells.at(-1) ?? '')
    if (states.length !== 1 || !states[0].checked || !/passed/i.test(states[0].label)) {
      blocked(`technical.${index + 1}: verification row is not marked Passed`)
    }
  })

  // Final go-live fields must contain actual values, not placeholders.
  const finalScope = scope(/^### Final Owner Go-Live Sign-Off/)
  const releaseSha = cleanField(fieldValue(finalScope, 'Release Commit SHA'))
  if (!/^[0-9a-fA-F]{7,40}$/.test(releaseSha)) blocked('go-live: Release Commit SHA is missing or invalid')
  const goLiveDate = cleanField(fieldValue(finalScope, 'Go-Live Approval Date'))
  if (!/^\d{4}-\d{2}-\d{2}$/.test(goLiveDate)) blocked('go-live: Go-Live Approval Date is missing or not YYYY-MM-DD')
  const goLiveSignature = cleanField(fieldValue(finalScope, 'Signature')).replace(/_+/g, '')
  if (!goLiveSignature) blocked('go-live: Signature is missing')
}
catch (error) {
  blocked(error instanceof Error ? error.message : String(error))
}

if (errors.length) {
  console.error('publish sign-off blocked:')
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log('publish sign-off validated: complete Phase 6 owner/legal scope resolved')
