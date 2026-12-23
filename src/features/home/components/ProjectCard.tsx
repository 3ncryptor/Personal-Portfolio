import Link from 'next/link'

import type { Project } from '@/features/projects/schema'
import { CardMedia } from '@/features/projects/components/CardMedia'
import { ProjectPeek } from '@/features/projects/components/ProjectPeek'
import { STAGE_LABEL } from '@/features/projects/stage'

interface ProjectCardProps {
  readonly project: Project
  /** h3 under a section heading (home), h2 straight under the page title (/projects). */
  readonly heading?: 'h2' | 'h3'
}

/**
 * A project card (S1.2, S2): a 16:10 cover (the 4K screenshot and its clip, or a quiet
 * typographic cover until one exists), then name, context and one sentence.
 */
export function ProjectCard({ project, heading: Heading = 'h3' }: ProjectCardProps) {
  return (
    <ProjectPeek project={project}>
      <Link
        href={`/projects/${project.slug}`}
        className="proj pressable"
        data-cursor={`${project.name} · ${project.kind}`}
      >
        {project.media ? (
          <div className="proj-cover proj-cover-media">
            <CardMedia cover={project.media.cover} clip={project.media.clip} />
          </div>
        ) : (
          <div className="proj-cover" aria-hidden="true">
            <span className="proj-cover-kind">{project.kind}</span>
            <span className="proj-cover-stack">{project.stack.join(' · ')}</span>
          </div>
        )}
        <div className="proj-body">
          <div className="proj-head">
            <Heading>
              {project.name}
              <span className="proj-arrow" aria-hidden="true">
                →
              </span>
            </Heading>
            <span className={`stage stage-${project.stage}`}>{STAGE_LABEL[project.stage]}</span>
          </div>
          {project.context && <p className="proj-context">{project.context}</p>}
          <p className="proj-line">{project.tagline}</p>
        </div>
      </Link>
    </ProjectPeek>
  )
}
