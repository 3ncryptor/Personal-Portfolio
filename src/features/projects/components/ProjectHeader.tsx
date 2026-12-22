import { formatStars } from '../github'
import type { Project } from '../schema'
import { STAGE_LABEL } from '../stage'

interface ProjectHeaderProps {
  readonly project: Project
  readonly stars: number | null
}

/** S3 header (buildPlan §8.0.6): name, stage, open-source badge, context, lead, links, meta. */
export function ProjectHeader({ project, stars }: ProjectHeaderProps) {
  const { links } = project
  return (
    <header className="proj-page-head">
      <p className="label">
        <a href="/projects" data-cursor="All projects">
          Projects
        </a>{' '}
        · {project.kind}
      </p>
      <div className="proj-title-row">
        <h1 className="proj-title">{project.name}</h1>
        <span className={`stage stage-${project.stage}`}>{STAGE_LABEL[project.stage]}</span>
        {project.openSource && <span className="proj-badge">Open source</span>}
      </div>
      {project.context && <p className="proj-page-context">{project.context}</p>}
      <p className="proj-lead">{project.tagline}</p>

      {(links.live ?? links.github ?? links.npm) && (
        <ul className="proj-links">
          {links.live && (
            <li>
              <a href={links.live} target="_blank" rel="noopener noreferrer" data-cursor="Open ↗">
                Live <span aria-hidden="true">↗</span>
              </a>
            </li>
          )}
          {links.github && (
            <li>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="GitHub ↗"
              >
                GitHub <span aria-hidden="true">↗</span>
                {stars !== null && (
                  <span
                    className="proj-stars"
                    aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}`}
                  >
                    ★ {formatStars(stars)}
                  </span>
                )}
              </a>
            </li>
          )}
          {links.npm && (
            <li>
              <a href={links.npm} target="_blank" rel="noopener noreferrer" data-cursor="npm ↗">
                npm <span aria-hidden="true">↗</span>
              </a>
            </li>
          )}
        </ul>
      )}

      <dl className="proj-meta">
        <div>
          <dt>Role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>Year</dt>
          <dd>{project.year}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{project.stack.join(' · ')}</dd>
        </div>
      </dl>
    </header>
  )
}
