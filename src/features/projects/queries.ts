import { projects } from '@content/projects'

import { type Project, projectSchema, type ProjectStage } from './schema'

const all = (): Project[] =>
  projectSchema
    .array()
    .parse(projects)
    .toSorted((a, b) => a.order - b.order)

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
