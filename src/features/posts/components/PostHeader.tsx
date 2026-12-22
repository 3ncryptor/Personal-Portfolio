import Link from 'next/link'

import type { Post } from '../schema'

const DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC'
})

/** S5.1: kicker, title, dek, byline (buildPlan §8.4). */
export function PostHeader({ post, author }: { readonly post: Post; readonly author: string }) {
  const kicker = post.kicker ?? [post.type, ...post.topics].join(' · ')
  return (
    <header className="post-head">
      <p className="post-kicker">{kicker}</p>
      <h1>{post.title}</h1>
      <p className="post-dek">{post.dek}</p>
      <p className="post-byline">
        <span>{author}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.date.toISOString()}>{DATE.format(post.date)}</time>
        {post.updated && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              updated <time dateTime={post.updated.toISOString()}>{DATE.format(post.updated)}</time>
            </span>
          </>
        )}
        {post.project && (
          <>
            <span aria-hidden="true">·</span>
            <Link href={`/projects/${post.project}`}>Part of a project →</Link>
          </>
        )}
      </p>
    </header>
  )
}
