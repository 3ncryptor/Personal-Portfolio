import type { ProjectStage } from './schema'

export const STAGE_LABEL: Record<ProjectStage, string> = {
  live: 'Live',
  beta: 'Beta',
  building: 'Building',
  archived: 'Archived'
}
