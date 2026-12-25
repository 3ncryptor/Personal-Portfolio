import type { Experience } from '@/features/experience/schema'

/**
 * Experience until P7 (D35). DRAFT: roles and years from v1 (Aug 2026) and GitHub (organisation
 * membership, commit history); the owner sends the final data. Temporary copy in the style of Tooba's
 * site (§7.6.1): what was owned, then a result or what it taught.
 * Security engagements are under NDA and never appear here (buildPlan §8.11).
 */
export const experience: Experience[] = [
  {
    org: 'BellCurve Studio',
    role: 'Founder',
    start: '2026',
    end: 'now',
    kind: 'work',
    place: 'India',
    note: 'An agency I started with friends. We build products for clients end to end, starting with their problem rather than our favourite stack. So far, every client has kept us on a long-term retainer.',
    order: 1
  },
  {
    org: 'DevClub',
    role: 'President',
    start: '2024',
    end: 'now',
    kind: 'community',
    place: 'Rishihood University',
    note: 'Executive, then vice president, now president. We build software the university runs on, including its website and its admissions exam. Nothing reaches production without passing my review.',
    order: 2
  },
  {
    org: 'Dcode',
    role: 'Co-founder',
    start: '2025',
    end: 'now',
    kind: 'work',
    note: 'An open-source platform we started, where developers compete on real repositories. The prize is a public profile that proves what they built. Résumés can say anything.',
    order: 3
  },
  {
    org: 'Creonity',
    role: 'Backend Lead',
    start: '2026',
    kind: 'work',
    note: 'Led the backend. Long enough to meet my own code in production, and still be on speaking terms with it.',
    order: 4
  },
  {
    org: 'Study2Win',
    role: 'AI/ML Intern',
    start: '2026',
    kind: 'work',
    note: 'Automations and full-stack builds, so the team does less by hand.',
    order: 5
  },
  {
    org: 'Society of Cyber Security',
    role: 'Vice President',
    start: '2024',
    end: '2025',
    kind: 'community',
    place: 'Rishihood University',
    note: "The college's security society. Where I found other people who liked taking systems apart.",
    order: 6
  },
  {
    org: 'Damru 2.0',
    role: 'Head of Events',
    start: '2025',
    kind: 'event',
    place: 'Rishihood University',
    note: "Head of events for the college's cultural fest. That meant a long guest list, a few well-known YouTubers among them, and a TEDx event we put on.",
    order: 7
  },
  {
    org: 'Corizo',
    role: 'Cybersecurity Intern',
    start: '2024',
    kind: 'work',
    note: 'My first security internship, and the first time anyone gave me a certificate for breaking things.',
    order: 8
  },
  {
    org: 'Neutron 2.0',
    role: 'Tech Lead',
    start: '2024',
    kind: 'event',
    place: 'Rishihood University',
    note: "Tech lead for the college's technical fest.",
    order: 9
  }
]
