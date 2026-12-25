import { getPost } from '@/features/posts/queries'

/** /writing/[slug].md (rewritten here): the glyph-stripped Markdown of a post (buildPlan §9.4). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug)
  if (!post) return new Response('Not found\n', { status: 404 })
  return new Response(post.markdownPublic, {
    headers: { 'content-type': 'text/markdown; charset=utf-8', 'x-robots-tag': 'noindex' }
  })
}
