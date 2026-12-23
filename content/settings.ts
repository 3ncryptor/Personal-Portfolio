import type { SettingsInput } from '@/features/settings/schema'

/**
 * Site settings until P7 moves them to MongoDB (D35). Read only through getSettings().
 * TEMPORARY copy modelled on the structure and tone of Tooba's site, in the owner's own facts (§7.6.1). Sources: the owner's answers (§1.5), the GitHub profile README
 * (Sep 2026) and commit history.
 */
export const settings: SettingsInput = {
  name: 'Aryan Vibhuti',
  headline: 'a backend and infrastructure developer',
  location: 'New Delhi, India',
  timeZone: 'Asia/Kolkata',
  studio: { name: 'BellCurve Studio' },
  bio: [
    [
      'I build the systems underneath products: the ',
      { text: 'APIs, databases and infrastructure', tone: 'a' },
      " that other things depend on. Right now I'm a founder at ",
      {
        text: 'BellCurve Studio',
        tone: 'c',
        cursor: 'My studio',
        sticker: 'logo:/images/brand/bellcurve-studio.png'
      },
      ' and the president of ',
      {
        text: 'DevClub',
        tone: 'a',
        cursor: 'DevClub · NST × RU',
        sticker: 'mark:/images/brand/devclub.svg'
      },
      ' at my college.'
    ],
    [
      "I've built exam platforms, learning platforms and tools for developers, from the first schema to the release that goes to production. I started out in ",
      { text: 'security', tone: 'b' },
      ', so I tend to think about how a system breaks before how it looks.'
    ],
    [
      "Away from the screen, it's usually a ",
      { text: 'hill walk', tone: 'a', cursor: 'Hill walks', sticker: 'icon:mountain' },
      ' with ',
      { text: 'kulhad chai', tone: 'b', cursor: 'Chai', sticker: 'icon:chai' },
      ", or a maths problem I can't let go of."
    ]
  ],
  now: 'Currently exploring Go, Kubernetes and distributed systems.',
  facts: ['New Delhi, India · IST', 'Founder, BellCurve Studio', 'President, DevClub'],
  tools: [
    'TypeScript',
    'Node.js',
    'Next.js',
    'Python',
    'Express',
    'PostgreSQL',
    'MongoDB',
    'Docker',
    'Linux',
    'Bash',
    'Claude Code'
  ],
  email: 'aryanvibhuti@gmail.com',
  links: {
    github: 'https://github.com/3ncryptor',
    linkedin: 'https://www.linkedin.com/in/aryan-vibhuti/',
    x: 'https://x.com/3ncryptor'
  }
}
