import { experience } from '@content/experience'

import { type Experience, experienceSchema } from './schema'

/** The experience rail, in display order (D35). */
export async function getExperience(): Promise<Experience[]> {
  return Promise.resolve(
    experienceSchema
      .array()
      .parse(experience)
      .toSorted((a, b) => a.order - b.order)
  )
}
