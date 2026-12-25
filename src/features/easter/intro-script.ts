/** sessionStorage key: the intro plays once per visit. */
export const INTRO_SEEN_KEY = 'intro-seen'

/**
 * Inline, render-blocking: marks <html> when this visit has already had the intro, so the
 * overlay never paints for returning pages. Blocked storage counts as seen (no intro, no risk).
 */
export const INTRO_SCRIPT = `(function(){var e=document.documentElement;try{if(sessionStorage.getItem('${INTRO_SEEN_KEY}'))e.setAttribute('data-intro-seen','')}catch(_){e.setAttribute('data-intro-seen','')}})()`
