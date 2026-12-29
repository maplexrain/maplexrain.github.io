import { useEffect, useState } from 'react'

export const FALLBACK_VERSION = '0.9.4'
const REPO_API = 'https://api.github.com/repos/maplexrain/unyra'
const RELEASE_API = `${REPO_API}/releases/latest`
const CACHE_KEY = 'unyra-gh-cache-v1'
const CACHE_TTL = 30 * 60 * 1000

export interface RepoInfo {
  version: string // without leading v
  tag: string
  downloadUrl: string
  releaseUrl: string
  stars: number | null
  isLive: boolean
}

const fallbackInfo: RepoInfo = {
  version: FALLBACK_VERSION,
  tag: `v${FALLBACK_VERSION}`,
  downloadUrl: `https://github.com/maplexrain/unyra/releases/download/v${FALLBACK_VERSION}/Unyra-${FALLBACK_VERSION}-Setup.exe`,
  releaseUrl: 'https://github.com/maplexrain/unyra/releases/latest',
  stars: null,
  isLive: false,
}

function readCache(): RepoInfo | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { ts: number; info: RepoInfo }
    if (Date.now() - parsed.ts < CACHE_TTL) return parsed.info
  } catch {
    // ignore cache errors
  }
  return null
}

function writeCache(info: RepoInfo) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), info }))
  } catch {
    // ignore cache errors
  }
}

let inflight: Promise<RepoInfo> | null = null

function fetchRepoInfo(): Promise<RepoInfo> {
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const [relRes, repoRes] = await Promise.all([
        fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(REPO_API, { headers: { Accept: 'application/vnd.github+json' } }).catch(() => null),
      ])

      if (!relRes.ok) return fallbackInfo
      const rel = (await relRes.json()) as {
        tag_name?: string
        html_url?: string
        assets?: { name: string; browser_download_url: string }[]
      }
      const tag = rel.tag_name || fallbackInfo.tag
      const version = tag.replace(/^v/i, '')
      const setupAsset = rel.assets?.find(
        (a) => a.name.endsWith('-Setup.exe') && !a.name.endsWith('.blockmap'),
      )

      let stars: number | null = null
      if (repoRes && repoRes.ok) {
        const repo = (await repoRes.json()) as { stargazers_count?: number }
        if (typeof repo.stargazers_count === 'number') stars = repo.stargazers_count
      }

      const info: RepoInfo = {
        version,
        tag,
        downloadUrl:
          setupAsset?.browser_download_url ||
          `https://github.com/maplexrain/unyra/releases/download/${tag}/Unyra-${version}-Setup.exe`,
        releaseUrl: rel.html_url || 'https://github.com/maplexrain/unyra/releases/latest',
        stars,
        isLive: true,
      }
      writeCache(info)
      return info
    } catch {
      return fallbackInfo
    } finally {
      inflight = null
    }
  })()
  return inflight
}

export function useGitHubRepo(): RepoInfo {
  const [info, setInfo] = useState<RepoInfo>(() => readCache() || fallbackInfo)

  useEffect(() => {
    let cancelled = false
    fetchRepoInfo().then((next) => {
      if (!cancelled) setInfo(next)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return info
}
