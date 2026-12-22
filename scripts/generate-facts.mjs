#!/usr/bin/env node
// Facts generator for the Daedalus documentation site.
//
// Every count and version string shown on the site comes from this file.
// The inputs are the public GitHub REST API, read at the *latest release tag*
// of each Daedalus repository, so a stale literal cannot survive a release.
//
// Failure policy: any API error is fatal. The build must fail loudly instead of
// reusing previously generated data, because a cached fallback is exactly the
// kind of drift this generator exists to remove.
//
// Request budget: 4 release lookups + 3 git trees + 14 plugin manifests + 1
// pin file = 22 requests per run, well inside the unauthenticated hourly quota.

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const OWNER = 'Daedalusys'
const API_ROOT = 'https://api.github.com'
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '..')
const OUTPUT_PATH = resolve(REPO_ROOT, 'docs/.vitepress/data/facts.json')

// Repositories that make up Daedalus, in the order used by the version matrix.
const REPOSITORIES = ['daedalus-core', 'daedalus-sdk', 'daedalus-plugins', 'daedalus-agent']

// Path of the cross-repository pin file inside daedalus-core.
const PINS_PATH = 'files/scripts/cross-repo-pins.env'

const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''

/**
 * Call the GitHub REST API and return the parsed JSON body.
 * Throws on a non-2xx status so the caller aborts the whole run.
 */
async function api(path) {
  const headers = {
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'daedalus-docs-fact-generator'
  }
  if (TOKEN) headers.authorization = `Bearer ${TOKEN}`

  const response = await fetch(`${API_ROOT}${path}`, { headers })
  if (!response.ok) {
    const body = await response.text()
    throw new Error(`GitHub API ${response.status} ${response.statusText} for ${path}: ${body.slice(0, 400)}`)
  }
  return response.json()
}

/** Latest published release of a repository. */
async function latestRelease(repository) {
  const release = await api(`/repos/${OWNER}/${repository}/releases/latest`)
  return {
    tag: release.tag_name,
    name: release.name ?? release.tag_name,
    publishedAt: release.published_at ?? null,
    url: release.html_url,
    assets: (release.assets ?? []).map((asset) => asset.name).sort()
  }
}

/**
 * Recursive git tree of a ref.
 * The endpoint accepts a tag name or a commit sha, which is what the release
 * lookup above hands over.
 */
async function gitTree(repository, ref) {
  const tree = await api(`/repos/${OWNER}/${repository}/git/trees/${encodeURIComponent(ref)}?recursive=1`)
  if (tree.truncated) {
    throw new Error(`git tree for ${repository}@${ref} was truncated; cannot enumerate the release contents`)
  }
  return tree.tree.map((entry) => entry.path)
}

/** Decode a base64 GitHub contents payload into a UTF-8 string. */
function decodeContent(payload) {
  if (payload.encoding === 'base64') {
    return Buffer.from(payload.content.replace(/\n/g, ''), 'base64').toString('utf8')
  }
  if (payload.encoding === 'utf-8' || payload.encoding === undefined) {
    return payload.content
  }
  throw new Error(`unsupported content encoding: ${payload.encoding}`)
}

/** Read one file from a repository at a given ref. */
async function readFile(repository, path, ref) {
  const payload = await api(`/repos/${OWNER}/${repository}/contents/${path}?ref=${encodeURIComponent(ref)}`)
  return decodeContent(payload)
}

/**
 * Plugin capability manifests: one `daedalus.plugin.json` per capability
 * directory in the daedalus-plugins release.
 */
async function collectCapabilities(ref) {
  const paths = await gitTree('daedalus-plugins', ref)
  const manifestPaths = paths.filter((path) => /\/daedalus\.plugin\.json$/.test(path))
  const capabilities = []
  for (const path of manifestPaths.sort()) {
    const raw = await readFile('daedalus-plugins', path, ref)
    const manifest = JSON.parse(raw)
    const permissions = manifest.permissions ?? {}
    capabilities.push({
      id: manifest.id,
      name: manifest.name ?? manifest.id,
      directory: path.replace(/\/daedalus\.plugin\.json$/, ''),
      tools: Array.isArray(manifest.tools) ? manifest.tools : [],
      permissions: {
        read: permissions.read ?? [],
        write: permissions.write ?? [],
        run: permissions.run ?? []
      },
      resources: Array.isArray(manifest.resources) ? manifest.resources : []
    })
  }
  return capabilities
}

/**
 * SDK top-level package index.
 * A top-level directory is a package when it holds `.go` files directly, which
 * is the same set `go list` reports for the module root.
 */
async function collectSdkPackages(ref) {
  const paths = await gitTree('daedalus-sdk', ref)
  const packages = new Map()
  for (const path of paths) {
    if (!path.includes('/')) continue
    const [directory, file] = path.split('/')
    if (file.includes('/')) continue
    if (!file.endsWith('.go')) continue
    if (!packages.has(directory)) packages.set(directory, 0)
    packages.set(directory, packages.get(directory) + 1)
  }
  return [...packages.entries()]
    .map(([name, files]) => ({ name, files }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Cross-repository pin versions read from the daedalus-core release. */
async function collectPins(ref) {
  const raw = await readFile('daedalus-core', PINS_PATH, ref)
  const pins = {}
  for (const line of raw.split('\n')) {
    const match = /^\s*(SDK_VERSION|PLUGINS_VERSION)\s*=\s*(\S+)\s*$/.exec(line)
    if (match) pins[match[1]] = match[2]
  }
  if (!pins.SDK_VERSION) throw new Error(`${PINS_PATH} carries no SDK_VERSION`)
  if (!pins.PLUGINS_VERSION) throw new Error(`${PINS_PATH} carries no PLUGINS_VERSION`)
  return pins
}

/** Evidence files: every `EVIDENCE*.md` under `tests/` in the daedalus-core release. */
async function collectEvidence(ref) {
  const paths = await gitTree('daedalus-core', ref)
  return paths
    .filter((path) => path.startsWith('tests/') && /\/EVIDENCE[^/]*\.md$/.test(path))
    .sort()
}

async function main() {
  const releases = {}
  for (const repository of REPOSITORIES) {
    releases[repository] = await latestRelease(repository)
  }

  const coreTag = releases['daedalus-core'].tag
  const sdkTag = releases['daedalus-sdk'].tag
  const pluginsTag = releases['daedalus-plugins'].tag

  const facts = {
    generatedAt: new Date().toISOString(),
    owner: OWNER,
    releases,
    pins: await collectPins(coreTag),
    caps: await collectCapabilities(pluginsTag),
    sdkPackages: await collectSdkPackages(sdkTag),
    evidence: await collectEvidence(coreTag)
  }

  await mkdir(dirname(OUTPUT_PATH), { recursive: true })
  await writeFile(OUTPUT_PATH, `${JSON.stringify(facts, null, 2)}\n`, 'utf8')

  const assetCount = Object.values(releases).reduce((total, release) => total + release.assets.length, 0)
  console.log(
    `facts: ${facts.caps.length} capabilities, ${facts.sdkPackages.length} SDK packages, ` +
      `${facts.evidence.length} evidence files, ${Object.keys(releases).length} releases, ` +
      `${assetCount} release assets -> ${OUTPUT_PATH}`
  )
}

main().catch((error) => {
  console.error(`fact generation failed: ${error.message}`)
  process.exit(1)
})
