import type { SettingsInput } from '@/features/settings/schema'

/**
 * Site settings until P7 moves them to MongoDB (D35). Read only through getSettings().
 * TEMPORARY copy modelled on the structure and tone of Tooba's site, in the owner's own facts (§7.6.1). Sources: the owner's answers (§1.5), the GitHub profile README
 * (Sep 2026) and commit history.
 */
export const settings: SettingsInput = {
  name: 'Aryan Vibhuti',
  headline: 'a backend and infrastructure engineer',
  location: 'New Delhi, India',
  timeZone: 'Asia/Kolkata',
  studio: { name: 'BellCurve Studio' },
  bio: [
    [
      'I build the parts of a product nobody notices until they break: ',
      { text: 'APIs, databases and the infrastructure under them', tone: 'a' },
      '. Right now I run ',
      {
        text: 'BellCurve Studio',
        tone: 'c',
        cursor: 'My studio',
        sticker: 'logo:/images/brand/bellcurve-studio.png'
      },
      ' and, somehow, ',
      {
        text: 'DevClub',
        tone: 'a',
        cursor: 'DevClub · NST × RU',
        sticker: 'mark:/images/brand/devclub.svg'
      },
      ' at my college.'
    ],
    [
      'I started as a ',
      { text: 'pen tester', tone: 'b', cursor: 'Pen tester, still' },
      ', picked up twenty-odd clients along the way, and now mostly build. I still read every login form like it owes me money.'
    ],
    [
      "Away from the screen, it's my ",
      { text: 'headphones', tone: 'c', cursor: 'Usually Nusrat Fateh Ali Khan' },
      ', a ',
      { text: 'kulhad chai', tone: 'b', cursor: 'Chai', sticker: 'icon:chai' },
      ' and a ',
      { text: 'long walk alone', tone: 'a', cursor: 'Long walks, alone', sticker: 'icon:mountain' },
      ', to get my mind off everything except the maths problem I took with me.'
    ]
  ],
  now: "Lately I've been spending more time with Go and Kubernetes. Old habits, new tools.",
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
