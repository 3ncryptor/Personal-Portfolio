import Link from 'next/link'

import type { Project } from '@/features/projects/schema'
import { ProjectPeek } from '@/features/projects/components/ProjectPeek'
import { STAGE_LABEL } from '@/features/projects/stage'

/** A project card (S1.2, S2): a quiet cover (kind and stack) until real covers arrive, then name, context, one sentence. */
export function ProjectCard({ project }: { readonly project: Project }) {
  return (
    <ProjectPeek project={project}>
      <Link
        href={`/projects/${project.slug}`}
        className="proj pressable"
        data-cursor="View project"
      >
        <div className="proj-cover" aria-hidden="true">
          <span className="proj-cover-kind">{project.kind}</span>
          <span className="proj-cover-stack">{project.stack.join(' · ')}</span>
        </div>
        <div className="proj-body">
          <div className="proj-head">
            <h3>{project.name}</h3>
            <span className={`stage stage-${project.stage}`}>{STAGE_LABEL[project.stage]}</span>
          </div>
          {project.context && <p className="proj-context">{project.context}</p>}
          <p className="proj-line">{project.tagline}</p>
        </div>
      </Link>
    </ProjectPeek>
  )
}
