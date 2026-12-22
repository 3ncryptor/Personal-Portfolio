import type { MetadataRoute } from 'next'

import { getPosts } from '@/features/posts/queries'
import { siteUrl } from '@/lib/site'

/** Public pages and posts (unlisted posts are left out). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const posts = await getPosts()
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/writing`, changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map((p) => ({
      url: `${base}/writing/${p.slug}`,
      lastModified: p.updated ?? p.date,
      priority: 0.7
    }))
  ]
}
