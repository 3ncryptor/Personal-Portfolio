/**
 * Follow cards (buildPlan §8.0, "Follow cards"): static profile data built from settings.
 * No live API call: a third-party fetch on every visit would leak visitors to that service,
 * fail when it is down, and show follower counts that are stale by the next day.
 */

export type FollowNetwork = 'x' | 'linkedin'

export interface FollowAvatar {
  readonly src: string
  readonly srcSet: string
}

export interface FollowProfile {
  readonly network: FollowNetwork
  /** Visible link text: "X" or "LinkedIn". */
  readonly label: string
  readonly name: string
  /** "@3ncryptor" on X; "in/aryan-vibhuti" on LinkedIn. */
  readonly handle: string
  readonly line: string
  readonly location: string
  readonly profileUrl: string
  /** Where the card's button goes: X's follow intent, or the LinkedIn profile. */
  readonly actionUrl: string
  readonly actionLabel: string
  readonly avatar: FollowAvatar
}

export interface FollowSource {
  readonly name: string
  readonly headline: string
  readonly location: string
  readonly studio?: { readonly name: string } | undefined
  readonly links: { readonly x: string; readonly linkedin: string }
}

/** The account name from an X profile URL, or null when the URL has none. */
export function xHandle(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url)
    if (!/(^|\.)(x|twitter)\.com$/i.test(hostname)) return null
    const first = pathname.split('/').find(Boolean)
    return first && /^\w{1,15}$/.test(first) ? first : null
  } catch {
    return null
  }
}

/** "in/aryan-vibhuti" from a LinkedIn profile URL, or null when the URL is not one. */
export function linkedinPath(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url)
    if (!/(^|\.)linkedin\.com$/i.test(hostname)) return null
    const match = /^\/in\/([\w-]+)\/?$/.exec(pathname)
    return match?.[1] ? `in/${match[1]}` : null
  } catch {
    return null
  }
}

/** X's follow dialog for a handle. */
export function xFollowIntent(handle: string): string {
  return `https://x.com/intent/follow?screen_name=${encodeURIComponent(handle)}`
}

/** "a backend and infrastructure developer" → "Backend and infrastructure developer". */
export function asSentence(headline: string): string {
  const bare = headline.trim().replace(/^(a|an)\s+/i, '')
  return bare.charAt(0).toUpperCase() + bare.slice(1)
}

/** The two follow profiles, X first. X is skipped if its URL has no handle. */
export function buildFollowProfiles(
  source: FollowSource,
  avatar: FollowAvatar
): readonly FollowProfile[] {
  const role = asSentence(source.headline)
  const handle = xHandle(source.links.x)
  const line = source.studio ? `${role}. Founder, ${source.studio.name}.` : `${role}.`
  const linkedin: FollowProfile = {
    network: 'linkedin',
    label: 'LinkedIn',
    name: source.name,
    handle: linkedinPath(source.links.linkedin) ?? 'LinkedIn',
    line,
    location: source.location,
    profileUrl: source.links.linkedin,
    actionUrl: source.links.linkedin,
    actionLabel: 'Connect',
    avatar
  }
  if (!handle) return [linkedin]
  const x: FollowProfile = {
    network: 'x',
    label: 'X',
    name: source.name,
    handle: `@${handle}`,
    line,
    location: source.location,
    profileUrl: source.links.x,
    actionUrl: xFollowIntent(handle),
    actionLabel: 'Follow',
    avatar
  }
  return [x, linkedin]
}
