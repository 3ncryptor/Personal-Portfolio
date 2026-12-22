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
    start: '2024',
    end: 'now',
    kind: 'work',
    place: 'India',
    note: 'A studio I started with friends to build products for clients, from the first call to the handover.',
    order: 1
  },
  {
    org: 'DevClub',
    role: 'President',
    start: '2024',
    end: 'now',
    kind: 'community',
    place: 'Rishihood University',
    note: 'Started as an executive, then vice president. We build software the university runs on, including its website and its admissions exam, and I review what goes to production.',
    order: 2
  },
  {
    org: 'Study2Win',
    role: 'AI/ML Intern',
    start: '2026',
    kind: 'work',
    note: 'Automations and full-stack builds for the team.',
    order: 3
  },
  {
    org: 'Society of Cyber Security',
    role: 'Vice President',
    start: '2024',
    end: '2025',
    kind: 'community',
    place: 'Rishihood University',
    note: "The college's security society. Where I found other people who liked taking systems apart.",
    order: 4
  },
  {
    org: 'Damru 2.0',
    role: 'Head of Events',
    start: '2025',
    kind: 'event',
    place: 'Rishihood University',
    note: "Ran the events for the college's cultural fest.",
    order: 5
  },
  {
    org: 'Corizo',
    role: 'Cybersecurity Intern',
    start: '2024',
    kind: 'work',
    note: 'My first security internship.',
    order: 6
  },
  {
    org: 'Neutron 2.0',
    role: 'Head of Tech',
    start: '2024',
    kind: 'event',
    place: 'Rishihood University',
    note: "Ran the tech for the college's tech fest.",
    order: 7
  }
]
