interface FigureProps {
  readonly src: string
  readonly alt: string
  readonly caption?: string | null | undefined
  readonly inline?: boolean
}

/**
 * An image in a post (buildPlan §9.5). Local WebP files in public/images/ for now; `cloudinary:`
 * references are accepted by the validator and get their URLs when the media pipeline lands (P9).
 */
export function Figure({ src, alt, caption, inline = false }: FigureProps) {
  if (src.startsWith('cloudinary:')) {
    return <span className="img-pending">{alt}</span>
  }
  const img = <img src={src} alt={alt} loading="lazy" decoding="async" />
  if (inline) return <span className="figure-inline">{img}</span>
  return (
    <figure className="figure">
      {img}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
