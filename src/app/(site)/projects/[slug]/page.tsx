import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { WritingList } from '@/features/home/components/WritingList'
import { getPosts } from '@/features/posts/queries'
import { ProjectFooter } from '@/features/projects/components/ProjectFooter'
import { ProjectReel } from '@/features/projects/components/ProjectReel'
import { ProjectHeader } from '@/features/projects/components/ProjectHeader'
import { MarkdownBody } from '@/features/content/render/MarkdownBody'
import { ChapterRail } from '@/features/posts/components/ChapterRail'
import {
  getAdjacentProjects,
  getProject,
  getProjectBody,
  getProjects
} from '@/features/projects/queries'
import { getRepoStars } from '@/features/projects/stars'
import { getSettings } from '@/features/settings/queries'
import { siteUrl } from '@/lib/site'

interface PageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProject((await params).slug)
  if (!project) return {}
  return {
    title: project.name,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { type: 'website', title: project.name, description: project.tagline }
  }
}

/** S3 Project page (buildPlan §8.0.6). Placeholder state until each project gets its write-up. */
export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) notFound()
  const [settings, adjacent, related, stars, body] = await Promise.all([
    getSettings(),
    getAdjacentProjects(slug),
    getPosts({ project: slug }),
    project.links.github ? getRepoStars(project.links.github) : Promise.resolve(null),
    getProjectBody(slug)
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':
      project.kind.toLowerCase().includes('cli') || project.openSource
        ? 'SoftwareApplication'
        : 'CreativeWork',
    name: project.name,
    description: project.summary,
    url: `${siteUrl()}/projects/${project.slug}`,
    author: { '@type': 'Person', name: settings.name },
    dateCreated: String(project.year),
    ...(project.links.github ? { codeRepository: project.links.github } : {}),
    ...(project.links.live ? { sameAs: project.links.live } : {})
  }

  const rest = (
    <>
      {related.length > 0 && (
        <section className="proj-related" aria-labelledby="related-label">
          <h2 className="label" id="related-label">
            Writing about it
          </h2>
          <WritingList posts={related} />
        </section>
      )}
      <ProjectFooter
        previous={adjacent.previous}
        next={adjacent.next}
        email={settings.email}
        bookingUrl={settings.bookingUrl}
      />
      <p className="rss-line">
        <Link href="/projects">← All projects</Link>
      </p>
    </>
  )

  return (
    <article className="page proj-page">
      <div className="col-read">
        <ProjectHeader project={project} stars={stars} />
        {project.video ? (
          <ProjectReel name={project.name} src={project.video.src} poster={project.video.poster} />
        ) : (
          <div className="proj-hero" aria-hidden="true">
            <span className="proj-hero-kind">{project.kind}</span>
            <span className="proj-hero-name">{project.name}</span>
            <span className="proj-hero-stack">{project.stack.join(' · ')}</span>
          </div>
        )}
      </div>
      {body ? (
        <div className="post-layout">
          <ChapterRail toc={body.toc} />
          <div className="col-read post-body proj-writeup">
            <MarkdownBody tree={body.tree} />
            {rest}
          </div>
        </div>
      ) : (
        <div className="col-read">
          <div className="prose proj-writeup">
            <p>{project.summary}</p>
            <p className="proj-soon">Full write-up coming soon.</p>
          </div>
          {rest}
        </div>
      )}
      <script
        type="application/ld+json"
        // JSON.stringify of our own data; `<` is escaped so it cannot close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </article>
  )
}
