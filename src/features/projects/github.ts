/** "owner/repo" from a GitHub repository URL, or null when the URL is not one. */
export function repoPath(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url)
    if (hostname !== 'github.com' && hostname !== 'www.github.com') return null
    const [owner, repo] = pathname.split('/').filter(Boolean)
    const valid = /^[\w.-]+$/
    return owner && repo && valid.test(owner) && valid.test(repo)
      ? `${owner}/${repo.replace(/\.git$/, '')}`
      : null
  } catch {
    return null
  }
}

/** Star counts the way GitHub shows them: 950, 1.2k, 12k. */
export function formatStars(stars: number): string {
  if (stars < 1000) return String(stars)
  const k = stars / 1000
  return `${k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}k`
}
