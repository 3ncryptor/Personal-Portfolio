import 'server-only'

import { cacheLife } from 'next/cache'

import { logger } from '@/lib/logger'

import { repoPath } from './github'

const TIMEOUT_MS = 5000

/**
 * GitHub stars for a repository, fetched on the server and cached for days (buildPlan §8.0.6:
 * never a client call). Any failure (rate limit, network, unknown repo) returns null and the
 * page simply shows no count. Only the public repository path is sent.
 */
export async function getRepoStars(url: string): Promise<number | null> {
  'use cache'
  cacheLife('days')
  const path = repoPath(url)
  if (!path) return null
  try {
    const res = await fetch(`https://api.github.com/repos/${path}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    if (!res.ok) {
      logger.warn('github.stars.http', { status: res.status })
      return null
    }
    const data = (await res.json()) as { stargazers_count?: unknown }
    return typeof data.stargazers_count === 'number' ? data.stargazers_count : null
  } catch (error) {
    logger.warn('github.stars.failed', { reason: error instanceof Error ? error.name : 'unknown' })
    return null
  }
}
