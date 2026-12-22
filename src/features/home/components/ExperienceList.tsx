import type { Experience } from '@/features/experience/schema'

function years(e: Experience): string {
  if (!e.end) return e.start
  return `${e.start} – ${e.end === 'now' ? 'Now' : e.end.slice(2)}`
}

/** S1.3 Experience: org, years, role · place, and what I did there. */
export function ExperienceList({ items }: { readonly items: readonly Experience[] }) {
  return (
    <ol className="exp">
      {items.map((e) => (
        <li key={`${e.org}-${e.role}`}>
          <div className="exp-head">
            <b>{e.org}</b>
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
  )
}
