#!/usr/bin/env node
// Lightweight credential scan for the documentation site.
//
// The site has no runtime credentials of its own, so the gate only has to catch
// the accident: a pasted API key or token committed into the prose, a sample
// config or a script. The scan covers `docs/` and `scripts/`.
//
// Why a gate at all: the Daedalus repositories once leaked a model gateway key
// into a public tree, and redaction that depends on people remembering does not
// hold. This gate turns that class of accident into a red build.
//
// The patterns are split into pieces so this file does not match itself.

import { readdir, readFile } from 'node:fs/promises'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '..')
const SCAN_ROOTS = ['docs', 'scripts']

// High-signal credential shapes. The literals are split so this file stays clean.
const PATTERNS = [
  { name: 'GitHub token', regex: new RegExp('gh' + '[pousr]_[A-Za-z0-9]{20,}') },
  { name: 'Anthropic key', regex: new RegExp('sk' + '-ant-[A-Za-z0-9_-]{20,}') },
  { name: 'OpenAI-style key', regex: new RegExp('sk' + '-[A-Za-z0-9]{32,}') },
  { name: 'AWS access key id', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'Google API key', regex: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'Slack token', regex: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'private key block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ }
]

// A credential-ish name assigned a quoted literal of real length.
const ASSIGNMENT_PATTERN = new RegExp(
  '\\b(api[_-]?key|secret|password|passwd|auth[_-]?token|access[_-]?token)\\b["\']?\\s*[:=]\\s*["\'][^"\']{12,}["\']',
  'i'
)

// Values that are placeholders rather than leaked secrets.
const PLACEHOLDER_PATTERN = /(<[^>]*>|\bexample\b|\bxxx+\b|\bplaceholder\b|\bchangeme\b|\bredacted\b)/i

const TEXT_EXTENSIONS = new Set(['.md', '.mjs', '.js', '.ts', '.mts', '.json', '.yml', '.yaml', '.txt', '.css'])
const SKIPPED_DIRECTORIES = new Set(['node_modules', 'dist', 'cache', '.git'])

/** Collect every scannable file under the given roots. */
async function collectFiles(root) {
  const found = []
  async function walk(directory) {
    let entries
    try {
      entries = await readdir(directory, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        if (SKIPPED_DIRECTORIES.has(entry.name)) continue
        await walk(path)
        continue
      }
      if (!entry.isFile()) continue
      if (!TEXT_EXTENSIONS.has(extname(entry.name))) continue
      found.push(path)
    }
  }
  await walk(root)
  return found
}

async function main() {
  const files = []
  for (const root of SCAN_ROOTS) {
    files.push(...(await collectFiles(resolve(REPO_ROOT, root))))
  }

  const findings = []
  for (const file of files) {
    const text = await readFile(file, 'utf8')
    const lines = text.split('\n')
    lines.forEach((line, index) => {
      for (const { name, regex } of PATTERNS) {
        if (regex.test(line)) {
          findings.push({ file: relative(REPO_ROOT, file), line: index + 1, what: name })
        }
      }
      const assignment = ASSIGNMENT_PATTERN.exec(line)
      if (assignment && !PLACEHOLDER_PATTERN.test(assignment[0])) {
        findings.push({ file: relative(REPO_ROOT, file), line: index + 1, what: 'credential assignment' })
      }
    })
  }

  if (findings.length > 0) {
    for (const finding of findings) {
      console.error(`FAIL: ${finding.file}:${finding.line} looks like ${finding.what}`)
    }
    console.error(`secret scan: ${findings.length} finding(s) in ${files.length} file(s)`)
    process.exit(1)
  }

  console.log(`secret scan: no credential-like content in ${files.length} file(s)`)
}

main().catch((error) => {
  console.error(`secret scan failed: ${error.message}`)
  process.exit(1)
})
