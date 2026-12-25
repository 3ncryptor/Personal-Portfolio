import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { ProjectCard } from '@/features/home/components/ProjectCard'
import { getProjects } from '@/features/projects/queries'
import { PROJECT_STAGES, type ProjectStage } from '@/features/projects/schema'
import { STAGE_LABEL } from '@/features/projects/stage'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Exam platforms, developer tools, and the systems underneath them.',
  alternates: { canonical: '/projects' }
}

interface PageProps {
  readonly searchParams: Promise<{ stage?: string }>
}

const isStage = (s: string | undefined): s is ProjectStage =>
  s !== undefined && (PROJECT_STAGES as readonly string[]).includes(s)

/** S2 Projects (buildPlan §8.0.5). Filters live in the URL, so they work without JS and share. */
export default async function ProjectsPage({ searchParams }: PageProps) {
  const all = await getProjects()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Projects',
    url: `${siteUrl()}/projects`,
    numberOfItems: all.length,
    itemListElement: all.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${siteUrl()}/projects/${p.slug}`,
      name: p.name
    }))
  }
  return (
    <section className="col page" aria-labelledby="projects-title">
      <p className="label">Projects</p>
      <h1 id="projects-title" className="page-title">
        Things I’ve built, and the parts underneath that kept them standing.
      </h1>
      <p className="shelf-stat">{all.length} projects</p>
      {/* The unfiltered list is the fallback, so the page does not jump while the URL is read. */}
      <Suspense fallback={<Listing />}>
        <Filtered searchParams={searchParams} />
      </Suspense>
      <script
        type="application/ld+json"
        // JSON.stringify of our own data; `<` is escaped so it cannot close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </section>
  )
}

async function Filtered({ searchParams }: PageProps) {
  const { stage } = await searchParams
  return <Listing active={isStage(stage) ? stage : undefined} />
}

async function Listing({ active }: { readonly active?: ProjectStage } = {}) {
  const [shown, all] = await Promise.all([
    getProjects(active ? { stage: active } : {}),
    getProjects()
  ])
  const stages = PROJECT_STAGES.filter((s) => all.some((p) => p.stage === s))
  return (
    <>
      <nav className="filters" aria-label="Filter projects">
        <div className="filter-row">
          <Link href="/projects" className="chip-link" aria-current={!active ? 'page' : undefined}>
            All
          </Link>
          {stages.map((s) => (
            <Link
              key={s}
              href={`/projects?stage=${s}`}
              className="chip-link"
              aria-current={active === s ? 'page' : undefined}
            >
              {STAGE_LABEL[s]}
            </Link>
          ))}
        </div>
      </nav>
      {shown.length > 0 ? (
        <div className="proj-grid proj-grid-page" data-single={shown.length === 1 || undefined}>
          {shown.map((p) => (
            <ProjectCard key={p.slug} project={p} heading="h2" />
          ))}
        </div>
      ) : (
        <p className="empty">
          Nothing here yet. Give it a week. <Link href="/projects">See all projects</Link>
        </p>
      )}
    </>
  )
}
