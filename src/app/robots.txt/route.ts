import { siteUrl } from '@/lib/site'

/**
 * robots.txt as plain text, so it can carry comments for the people who read it by hand.
 * /admin is the real panel (buildPlan §10) and gets no joke; /wp-admin is the fake login.
 */
export function GET(): Response {
  const body = `# Hello, fellow reader of robots.txt.

User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin

# This isn't WordPress. You'll check anyway.
Disallow: /wp-admin

Sitemap: ${siteUrl()}/sitemap.xml
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
