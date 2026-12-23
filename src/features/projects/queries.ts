import { existsSync } from 'node:fs'
import path from 'node:path'

import { projects } from '@content/projects'

import { loadProjectBody, type ProjectBody } from './body'
import { type Project, projectSchema, type ProjectStage } from './schema'

/** The project's brand reel when both the video and its poster have been rendered. */
function reelFor(slug: string): Project['video'] {
  const dir = path.join(process.cwd(), 'public', 'videos', 'projects')
  const ok = existsSync(path.join(dir, `${slug}.mp4`)) && existsSync(path.join(dir, `${slug}.jpg`))
  return ok
    ? { src: `/videos/projects/${slug}.mp4`, poster: `/videos/projects/${slug}.jpg` }
    : undefined
}

/** The card's 4K cover, and its short clip when one has been rendered. */
function mediaFor(slug: string): Project['media'] {
  const pub = path.join(process.cwd(), 'public')
  const cover = `/images/projects/${slug}-cover.webp`
  if (!existsSync(path.join(pub, cover))) return undefined
  const clip = `/videos/projects/${slug}-card.mp4`
  return existsSync(path.join(pub, clip)) ? { cover, clip } : { cover }
}

let cache: Project[] | null = null

const all = (): Project[] => {
  cache ??= projectSchema
    .array()
    .parse(projects)
    .map((p) => ({ ...p, video: reelFor(p.slug), media: mediaFor(p.slug) }))
    .toSorted((a, b) => a.order - b.order)
  return cache
}

export interface ProjectFilter {
  featured?: boolean
  stage?: ProjectStage
}

/** Projects in display order (D35: the only way pages read them). */
export async function getProjects(filter: ProjectFilter = {}): Promise<Project[]> {
  return Promise.resolve(
    all().filter(
      (p) =>
        (filter.featured === undefined || p.featured === filter.featured) &&
        (filter.stage === undefined || p.stage === filter.stage)
    )
  )
}

export async function getProject(slug: string): Promise<Project | null> {
  return Promise.resolve(all().find((p) => p.slug === slug) ?? null)
}

/** Previous and next project in display order, for the project footer. */
export async function getAdjacentProjects(
  slug: string
): Promise<{ previous: Project | null; next: Project | null }> {
  const list = all()
  const i = list.findIndex((p) => p.slug === slug)
  return Promise.resolve(
    i === -1
      ? { previous: null, next: null }
      : { previous: list[i - 1] ?? null, next: list[i + 1] ?? null }
  )
}

/** A project's write-up, or null while it is still to come. */
export async function getProjectBody(slug: string): Promise<ProjectBody | null> {
  return Promise.resolve(loadProjectBody(slug))
}
