import type { Experience } from '@/features/experience/schema'
import { BRAND_STICKERS } from '@/features/shell/brands'

import { Trail } from './Trail'

function years(e: Experience): string {
  if (!e.end) return e.start
  return `${e.start} – ${e.end === 'now' ? 'Now' : e.end.slice(2)}`
}

/** S1.3 Experience: org, years, role · place, and what I did there, on a trail that grows as you scroll. */
export function ExperienceList({ items }: { readonly items: readonly Experience[] }) {
  return (
    <Trail>
      <ol className="exp">
        {items.map((e) => (
          <li key={`${e.org}-${e.role}`} data-year={e.start}>
            <div className="exp-head">
              <b
                data-cursor={BRAND_STICKERS[e.org] ? e.org : undefined}
                data-cursor-sticker={BRAND_STICKERS[e.org]}
              >
                {e.org}
              </b>
              <span className="exp-years">{years(e)}</span>
            </div>
            <span className="exp-role">
              {e.role}
              {e.place ? ` · ${e.place}` : ''}
            </span>
            {e.note && <p className="exp-note">{e.note}</p>}
          </li>
        ))}
      </ol>
    </Trail>
  )
}
