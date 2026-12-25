import 'server-only'

import { getImageProps } from 'next/image'

import paintAvatar from '../../../assets/scenes/PaintAvatar.jpg'

export interface AvatarImage {
  /** The avatar button: the whole painting at 64 px (192 px source for sharp 3x screens). */
  thumbSrc: string
  thumbSrcSet: string
  /** The whole painting, for the hover card. */
  cardSrc: string
  cardSrcSet: string
  alt: string
}

const ALT =
  'Watercolour portrait of Aryan, eyes closed and smiling, earphones in, snow mountains behind'

/** The owner's painted portrait (buildPlan §8.7), optimised for its two sizes. */
export function getAvatarImage(): AvatarImage {
  const thumb = getImageProps({
    src: paintAvatar,
    alt: ALT,
    width: 160,
    height: 160,
    quality: 80
  }).props
  const card = getImageProps({
    src: paintAvatar,
    alt: ALT,
    width: 520,
    height: 520,
    quality: 80
  }).props
  return {
    thumbSrc: thumb.src,
    thumbSrcSet: thumb.srcSet ?? thumb.src,
    cardSrc: card.src,
    cardSrcSet: card.srcSet ?? card.src,
    alt: ALT
  }
}
