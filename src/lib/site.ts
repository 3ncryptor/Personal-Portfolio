import { env } from './env'

/**
 * Absolute base URL for feeds, sitemap, llms.txt and OG images. SITE_URL wins; on Vercel the
 * production domain is used; otherwise localhost (development).
 */
export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = env.SITE_URL ?? (vercel ? `https://${vercel}` : 'http://localhost:3000')
  return url.replace(/\/$/, '')
}
