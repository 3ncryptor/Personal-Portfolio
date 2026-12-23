import type { MetadataRoute } from 'next'

import { getPosts } from '@/features/posts/queries'
import { getProjects } from '@/features/projects/queries'
import { siteUrl } from '@/lib/site'

/** Public pages and posts (unlisted posts are left out). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [posts, projects] = await Promise.all([getPosts(), getProjects()])
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/projects`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/writing`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/shelf`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, priority: 0.7 })),
    ...posts.map((p) => ({
      url: `${base}/writing/${p.slug}`,
      lastModified: p.updated ?? p.date,
      priority: 0.7
    }))
  ]
}
