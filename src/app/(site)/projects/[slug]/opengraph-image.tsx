import { ImageResponse } from 'next/og'

import { getProject, getProjects } from '@/features/projects/queries'

export const alt = 'Project by Aryan Vibhuti'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

/** G1: a typographic share image in the site's colours (buildPlan §8.0.13). */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = await getProject((await params).slug)
  const title = project?.name ?? 'Projects'
  const kicker = project ? [project.kind, project.stack.slice(0, 3).join(' · ')].join('  ·  ') : ''
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px',
        background: '#F3F1EC',
        color: '#1F1D1A',
        fontFamily: 'sans-serif'
      }}
    >
      <div style={{ display: 'flex', fontSize: 26, color: '#A34B28', letterSpacing: 1 }}>
        {kicker}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.1, letterSpacing: -1 }}>
          {title}
        </div>
        {project && (
          <div style={{ fontSize: 30, color: '#6B6760', lineHeight: 1.35 }}>{project.tagline}</div>
        )}
      </div>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, color: '#6B6760' }}
      >
        <div
          style={{
            display: 'flex',
            width: 44,
            height: 44,
            borderRadius: 10,
            background: '#1F1D1A',
            color: '#F3F1EC',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            fontWeight: 600
          }}
        >
          AV
        </div>
        Aryan Vibhuti
      </div>
    </div>,
    size
  )
}
