import { getPosts } from '@/features/posts/queries'
import { getProjects } from '@/features/projects/queries'
import { getSettings } from '@/features/settings/queries'
import { siteUrl } from '@/lib/site'

/** llms.txt: a plain map of the site for language models (buildPlan §8.1). Glyph-free by construction. */
export async function GET() {
  const [settings, posts, projects] = await Promise.all([getSettings(), getPosts(), getProjects()])
  const base = siteUrl()
  const body = `# ${settings.name}

> ${settings.headline}, ${settings.location}. Founder at ${settings.studio.name}.

## Writing
${posts.map((p) => `- [${p.title}](${base}/writing/${p.slug}.md): ${p.dek}`).join('\n')}

## Projects
${projects.map((p) => `- [${p.name}](${base}/projects/${p.slug}): ${p.tagline}`).join('\n')}

## Contact
- Email: ${settings.email}
- GitHub: ${settings.links.github}
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
