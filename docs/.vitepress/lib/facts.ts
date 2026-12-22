// Typed access to the generated facts file.
//
// The JSON is produced by `scripts/generate-facts.mjs` at build time and is not
// committed. Importing it here (rather than hard-coding numbers in the pages)
// is what keeps counts and version strings from drifting.

import rawFacts from '../data/facts.json'

export interface ReleaseFacts {
  tag: string
  name: string
  publishedAt: string | null
  url: string
  assets: string[]
}

export interface CapabilityFacts {
  id: string
  name: string
  directory: string
  tools: string[]
  permissions: {
    read: string[]
    write: string[]
    run: string[]
  }
  resources: Array<Record<string, unknown>>
}

export interface SdkPackageFacts {
  name: string
  files: number
}

export interface Facts {
  generatedAt: string
  owner: string
  releases: Record<string, ReleaseFacts>
  pins: { SDK_VERSION: string; PLUGINS_VERSION: string }
  caps: CapabilityFacts[]
  sdkPackages: SdkPackageFacts[]
  evidence: string[]
}

export const facts = rawFacts as unknown as Facts

/** Repository names in the order the version matrix shows them. */
export const REPOSITORY_ORDER = [
  'daedalus-core',
  'daedalus-sdk',
  'daedalus-plugins',
  'daedalus-agent'
] as const

/** Base URL for links into the GitHub repositories the facts came from. */
export const REPO_BROWSER_BASE = `https://github.com/${facts.owner}`
