import { getPosts } from '@/features/posts/queries'
import { getSettings } from '@/features/settings/queries'
import { siteUrl } from '@/lib/site'

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** RSS 2.0 of public posts (buildPlan §8.1). */
export async function GET() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()])
  const base = siteUrl()
  const items = posts
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${base}/writing/${p.slug}</link>
      <guid>${base}/writing/${p.slug}</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <description>${esc(p.dek)}</description>
${p.topics.map((t) => `      <category>${esc(t)}</category>`).join('\n')}
    </item>`
    )
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(settings.name)}: writing</title>
    <link>${base}/writing</link>
    <description>Notes on security, systems and the things I build.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
