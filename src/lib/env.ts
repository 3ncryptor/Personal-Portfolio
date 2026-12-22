import { z } from 'zod'

/**
 * Server-side settings, validated when first read; Next.js loads .env itself.
 * Every variable is listed in .env.example. The backend phases (buildPlan §26.1) add theirs here.
 */
export const envSchema = z.object({
  /** Public URL of the site, used for absolute links (OG images, RSS, sitemap). Unset in local development. */
  SITE_URL: z.url().optional()
})

export type Env = z.infer<typeof envSchema>

export const env: Env = envSchema.parse(process.env)
