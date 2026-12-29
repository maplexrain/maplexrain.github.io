export const FALLBACK_VERSION = '0.9.4'

export interface RepoInfo {
  version: string // without leading v
  tag: string
  downloadUrl: string
  releaseUrl: string
  stars: number | null
  isLive: boolean
}

/**
 * Release info is baked in at build time by scripts/resolve-release.mjs (CI sets
 * VITE_RELEASE_* env vars). Local dev or offline builds fall back to the last
 * published fallback version. No browser-side GitHub API calls are made.
 */
export function useGitHubRepo(): RepoInfo {
  const tag = import.meta.env.VITE_RELEASE_TAG || `v${FALLBACK_VERSION}`
  const version = tag.replace(/^v/i, '')
  const downloadUrl =
    import.meta.env.VITE_RELEASE_DOWNLOAD_URL ||
    `https://github.com/maplexrain/unyra/releases/download/${tag}/Unyra-${version}-Setup.exe`
  const releaseUrl = import.meta.env.VITE_RELEASE_HTML_URL || 'https://github.com/maplexrain/unyra/releases/latest'

  return {
    version,
    tag,
    downloadUrl,
    releaseUrl,
    stars: null,
    isLive: Boolean(import.meta.env.VITE_RELEASE_TAG),
  }
}
