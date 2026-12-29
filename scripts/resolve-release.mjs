/**
 * Resolve the latest desktop release during CI build and expose it to Vite
 * via GITHUB_ENV (VITE_RELEASE_*). This keeps visitor browsers away from
 * anonymous GitHub REST API calls that can hit 403 / rate limits on some networks.
 */
import { appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const REPO = 'maplexrain/unyra'
const FALLBACK_TAG = 'v0.9.4'

function buildFallback() {
  const tag = process.env.VITE_RELEASE_TAG || FALLBACK_TAG
  const version = tag.replace(/^v/i, '')
  return {
    tag,
    downloadUrl: `https://github.com/${REPO}/releases/download/${tag}/Unyra-${version}-Setup.exe`,
    releaseUrl: `https://github.com/${REPO}/releases/latest`,
  }
}

let resolved = buildFallback()
try {
  const raw = execFileSync('gh', ['api', `repos/${REPO}/releases/latest`], {
    encoding: 'utf8',
    env: { ...process.env, GH_TOKEN: process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const rel = JSON.parse(raw)
  const tag = rel.tag_name || resolved.tag
  const version = tag.replace(/^v/i, '')
  const setup = (rel.assets || []).find((a) => a.name.endsWith('-Setup.exe') && !a.name.endsWith('.blockmap'))
  resolved = {
    tag,
    downloadUrl: setup?.browser_download_url || `https://github.com/${REPO}/releases/download/${tag}/Unyra-${version}-Setup.exe`,
    releaseUrl: rel.html_url || `https://github.com/${REPO}/releases/latest`,
  }
  console.log(`Resolved latest release: ${tag} -> ${resolved.downloadUrl}`)
} catch (err) {
  console.warn(`Falling back to default release info: ${err?.message || err}`)
}

if (process.env.GITHUB_ENV) {
  appendFileSync(
    process.env.GITHUB_ENV,
    `VITE_RELEASE_TAG=${resolved.tag}\nVITE_RELEASE_DOWNLOAD_URL=${resolved.downloadUrl}\nVITE_RELEASE_HTML_URL=${resolved.releaseUrl}\n`,
    'utf8',
  )
}
