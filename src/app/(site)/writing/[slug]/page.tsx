import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MarkdownBody } from '@/features/content/render/MarkdownBody'
import { ChapterRail } from '@/features/posts/components/ChapterRail'
import { PostFooter } from '@/features/posts/components/PostFooter'
import { PostHeader } from '@/features/posts/components/PostHeader'
import { getAdjacentPosts, getPost, getPosts } from '@/features/posts/queries'
import { getSettings } from '@/features/settings/queries'

interface PageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await getPosts({ includeArchived: true })
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.seo?.title ?? post.title,
    description: post.seo?.description ?? post.dek,
    alternates: {
      canonical: `/writing/${post.slug}`,
      types: { 'text/markdown': `/writing/${post.slug}.md` }
    },
    robots: post.visibility === 'unlisted' ? { index: false } : undefined,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.dek,
      publishedTime: post.date.toISOString()
    }
  }
}

/** S5 Post (buildPlan §8.0.8, §8.4). */
export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const [settings, adjacent] = await Promise.all([getSettings(), getAdjacentPosts(slug)])

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.dek,
    datePublished: post.date.toISOString(),
    dateModified: (post.updated ?? post.date).toISOString(),
    author: { '@type': 'Person', name: settings.name },
    wordCount: post.wordCount
  }

  return (
    <article className="post">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }}
      />
      <div className="col-read">
        <PostHeader post={post} author={settings.name} />
      </div>
      <div className="post-layout">
        <ChapterRail toc={post.toc} />
        <div className="col-read post-body">
          <MarkdownBody tree={post.tree} />
          <PostFooter slug={post.slug} newer={adjacent.newer} older={adjacent.older} />
        </div>
      </div>
    </article>
  )
}
