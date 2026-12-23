import Link from 'next/link'

import { getExperience } from '@/features/experience/queries'
import { CopyEmailButton } from '@/features/home/components/CopyEmailButton'
import { ExperienceList } from '@/features/home/components/ExperienceList'
import { Intro } from '@/features/home/components/Intro'
import { ProjectCard } from '@/features/home/components/ProjectCard'
import { WritingCards } from '@/features/posts/components/WritingCards'
import { getPosts } from '@/features/posts/queries'
import { getProjects } from '@/features/projects/queries'
import { getSettings } from '@/features/settings/queries'
import { toolMarks } from '@/features/home/tool-marks'
import { getReadingNow } from '@/features/shelf/queries'

/** S1 Home (buildPlan §8.0.4). Every section reads through a query function; empty sections hide. */
export default async function Home() {
  const [settings, projects, experience, posts, reading] = await Promise.all([
    getSettings(),
    getProjects({ featured: true }),
    getExperience(),
    getPosts({ limit: 6 }),
    getReadingNow()
  ])
  const tools = toolMarks(settings.tools)

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: settings.name,
    jobTitle: settings.headline,
    address: { '@type': 'PostalAddress', addressLocality: settings.location },
    sameAs: [settings.links.github, settings.links.linkedin, settings.links.x]
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <Intro settings={settings} tools={tools} />

      {projects.length > 0 && (
        <section className="col sec reveal" id="projects" aria-labelledby="projects-label">
          <h2 className="label" id="projects-label">
            Selected work
          </h2>
          <div className="proj-grid proj-grid-home">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
          <Link href="/projects" className="more">
            All projects →
          </Link>
        </section>
      )}

      {experience.length > 0 && (
        <section className="col sec reveal" id="experience" aria-labelledby="experience-label">
          <h2 className="label" id="experience-label">
            Experience
          </h2>
          <ExperienceList items={experience} />
        </section>
      )}

      {posts.length > 0 && (
        <section className="col sec reveal" id="writing" aria-labelledby="writing-label">
          <h2 className="label" id="writing-label">
            Writing
          </h2>
          <WritingCards posts={posts} />
          <Link href="/writing" className="more">
            All writing →
          </Link>
        </section>
      )}

      {reading.length > 0 && (
        <section className="col sec sec-tight reveal" id="shelf" aria-labelledby="shelf-label">
          <h2 className="label" id="shelf-label">
            Reading now
          </h2>
          <Link
            href="/shelf"
            className="row hover-tint"
            data-cursor="Open the shelf"
            data-cursor-sticker={reading[0]?.cover ? `cover:${reading[0].cover}` : undefined}
          >
            <span className="row-title">
              {reading.map((b) => `${b.title} · ${b.author}`).join(', ')}
            </span>
            <span className="row-meta">The Shelf →</span>
          </Link>
        </section>
      )}

      <section className="col sec reveal" id="contact" aria-labelledby="contact-label">
        <h2 className="label" id="contact-label">
          Say hello
        </h2>
        <p className="contact-line">
          If you&apos;re building something and want a hand with the backend, or just want to talk,
          my inbox is open.
        </p>
        <p className="contact-actions">
          <CopyEmailButton email={settings.email} className="btn pressable" />
          <a
            className="btn btn-quiet pressable"
            href={settings.bookingUrl ?? `mailto:${settings.email}?subject=Let%27s%20talk`}
            {...(settings.bookingUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            Book a call
          </a>
        </p>
      </section>
    </>
  )
}
