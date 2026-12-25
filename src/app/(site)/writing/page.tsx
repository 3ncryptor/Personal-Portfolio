import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { WritingCards } from '@/features/posts/components/WritingCards'
import { getPosts, getTags } from '@/features/posts/queries'

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Long-form notes on security, systems, and what broke this time.',
  alternates: { canonical: '/writing', types: { 'application/rss+xml': '/rss.xml' } }
}

interface PageProps {
  readonly searchParams: Promise<{ type?: string; topic?: string; archive?: string }>
}

/** S4 Writing (buildPlan §8.0.7). Filters live in the URL and work without JS. */
export default function WritingPage({ searchParams }: PageProps) {
  return (
    <section className="col page" aria-labelledby="writing-title">
      <p className="label">Writing</p>
      <h1 id="writing-title" className="page-title">
        Notes on security, systems, and what broke this time.
      </h1>
      {/* The unfiltered list is the fallback, so the page does not jump while the URL is read. */}
      <Suspense fallback={<Listing />}>
        <Filtered searchParams={searchParams} />
      </Suspense>
      <p className="rss-line">
        <a href="/rss.xml">RSS feed</a>
      </p>
    </section>
  )
}

async function Filtered({ searchParams }: PageProps) {
  const { type, topic, archive } = await searchParams
  return <Listing type={type} topic={topic} archive={archive} />
}

async function Listing({
  type,
  topic,
  archive
}: { readonly type?: string; readonly topic?: string; readonly archive?: string } = {}) {
  const [posts, tags] = await Promise.all([
    getPosts({ type, topic, includeArchived: archive === '1' }),
    getTags()
  ])
  const chip = (label: string, href: string, on: boolean) => (
    <Link key={href} href={href} className="chip-link" aria-current={on ? 'page' : undefined}>
      {label}
    </Link>
  )
  return (
    <>
      <nav className="filters" aria-label="Filter writing">
        <div className="filter-row">
          {chip('All', '/writing', !type && !topic)}
          {tags.types.map((t) => chip(t.name, `/writing?type=${t.slug}`, type === t.slug))}
        </div>
        {tags.topics.length > 0 && (
          <div className="filter-row">
            {tags.topics.map((t) =>
              chip(`#${t.name}`, `/writing?topic=${t.slug}`, topic === t.slug)
            )}
          </div>
        )}
      </nav>
      {posts.length > 0 ? (
        <WritingCards posts={posts} heading="h2" />
      ) : (
        <p className="empty">
          Nothing here yet. <Link href="/writing">See all writing</Link>
        </p>
      )}
    </>
  )
}
