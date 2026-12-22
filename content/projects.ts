import type { Project } from '@/features/projects/schema'

/**
 * Projects until P7 (D35). Read only through features/projects/queries.ts.
 * TEMPORARY copy modelled on the structure and tone of Tooba's site (§7.6.1): a context line and one
 * sentence from the user's side for cards; `summary` is the longer lead on the project page.
 * Facts from the repositories (READMEs, commit history) and npm, Dec 2026. Order is a proposal (Q10).
 */
export const projects: Project[] = [
  {
    slug: 'rishi-pariksha',
    name: 'Rishi Pariksha',
    tagline:
      'The admissions test applicants take in a browser: a system check, an ID photo, a proctored exam, and a merit list at the end.',
    summary:
      "Candidates take a proctored exam in the browser, and staff build the tests, invigilate, grade and publish merit lists from one console. It's live and in use. Most of the work on my side was making a browser exam hard to cheat on while keeping it easy to take.",
    kind: 'Exam platform',
    context: 'Rishihood University · Web',
    role: 'Built the candidate side of the exam.',
    stage: 'live',
    year: 2026,
    stack: ['TypeScript', 'Next.js', 'Express', 'Prisma', 'PostgreSQL'],
    openSource: false,
    links: { live: 'https://exam-admin.rishihood.edu.in' },
    peek: {
      kind: 'site',
      image: '/images/projects/rishi-pariksha-peek.webp',
      url: 'exam-admin.rishihood.edu.in'
    },
    featured: true,
    order: 1
  },
  {
    slug: 'devstack',
    name: 'DevStack',
    tagline:
      'One command that turns an empty folder into a wired, tested TypeScript stack, booted and checked before you get it.',
    summary:
      'You pick the stack and it writes the project with the pieces already wired together: API, database, auth, tests, Docker and CI. Then it installs everything, runs every check and boots the app before handing it over. Actively developed, and aimed at becoming a default rather than a template generator people use once.',
    kind: 'CLI',
    context: 'Open source · CLI',
    role: 'Designed and built it.',
    stage: 'live',
    year: 2026,
    stack: ['TypeScript', 'Node.js', 'CLI'],
    openSource: true,
    links: {
      live: 'https://devstack-app-delta.vercel.app',
      github: 'https://github.com/3ncryptor/DevStack',
      npm: 'https://www.npmjs.com/package/create-devstack-app'
    },
    peek: {
      kind: 'site',
      image: '/images/projects/devstack-peek.webp',
      url: 'devstack-app-delta.vercel.app'
    },
    featured: true,
    order: 2
  },
  {
    slug: 'kestrel',
    name: 'Kestrel',
    tagline:
      "A terminal app that shows what's using your machine and runs your project's services, in one window.",
    summary:
      "It shows what's using your machine the way htop does, and starts and supervises your project's processes the way pm2 does. Because it does both, it can tell you that your own api is the process holding 1.2 GB, and which port it listens on. For macOS and Linux.",
    kind: 'Terminal app',
    context: 'Open source · macOS and Linux',
    role: 'Designed and built it.',
    stage: 'beta',
    year: 2026,
    stack: ['JavaScript', 'Node.js', 'TUI'],
    openSource: true,
    links: {
      github: 'https://github.com/3ncryptor/kestrel',
      npm: 'https://www.npmjs.com/package/kestrel-tui'
    },
    peek: { kind: 'terminal', lines: ['$ npm install -g kestrel-tui', '$ kestrel'] },
    featured: true,
    order: 3
  },
  {
    slug: 'rishihood-website',
    name: 'Rishihood University website',
    tagline:
      "The university's website, rebuilt by students, with an admin panel the staff use to edit pages themselves.",
    summary:
      'A student team at DevClub rebuilt the university website. I handled the releases from staging to production and built the admin panel, so the staff can edit pages themselves.',
    kind: 'Website',
    context: 'DevClub × Rishihood University · Web',
    role: 'Releases to production, and the admin panel.',
    stage: 'live',
    year: 2026,
    stack: ['TypeScript', 'Next.js'],
    openSource: false,
    links: { live: 'https://rishihood-web-update.vercel.app' },
    peek: {
      kind: 'site',
      image: '/images/projects/rishihood-website-peek.webp',
      url: 'rishihood-web-update.vercel.app'
    },
    featured: true,
    order: 4
  },
  {
    slug: 'blackbox',
    name: 'BlackBox',
    tagline:
      "A learning platform where any link on the web can become part of a course, with every student's progress tracked.",
    summary:
      'Any URL, not just YouTube, can become a learning resource, and students work through courses and track their progress. Students across the college use it. I worked on the catalogue, search, analytics and a round of security hardening.',
    kind: 'Learning platform',
    context: 'DevClub · Web',
    role: 'Catalogue, search, analytics and GitHub analytics; security hardening.',
    stage: 'live',
    year: 2026,
    stack: ['TypeScript', 'Next.js', 'Express', 'PostgreSQL', 'Redis'],
    openSource: false,
    links: { live: 'https://blackbox.devclubxnst.com' },
    peek: {
      kind: 'site',
      image: '/images/projects/blackbox-peek.webp',
      url: 'blackbox.devclubxnst.com'
    },
    featured: false,
    order: 5
  },
  {
    slug: 'algoledger',
    name: 'AlgoLedger',
    tagline:
      'Every accepted LeetCode solution, committed to a GitHub repository you own, with no server in between.',
    summary:
      "A browser extension that commits each accepted submission, with the problem and a README, to a repository you own. No backend and no external storage: GitHub itself is the database, so the archive stays permanent and outlives any service I'd otherwise have to run.",
    kind: 'Browser extension',
    context: 'Open source · Chrome extension',
    role: 'Designed and built it.',
    stage: 'live',
    year: 2026,
    stack: ['TypeScript', 'Chrome MV3', 'GitHub API'],
    openSource: true,
    links: {
      live: 'https://algoledger-rouge.vercel.app',
      github: 'https://github.com/3ncryptor/AlgoLedger'
    },
    peek: {
      kind: 'site',
      image: '/images/projects/algoledger-peek.webp',
      url: 'algoledger-rouge.vercel.app'
    },
    featured: false,
    order: 6
  },
  {
    slug: 'mailsender',
    name: 'MailSender',
    tagline: 'Personalised bulk email from the terminal, sent through your own Gmail.',
    summary:
      'A Python CLI for sending personalised email in bulk, with OAuth2 sign-in, templates, and retries with backoff when Gmail rate-limits.',
    kind: 'CLI',
    context: 'Open source · CLI',
    role: 'Designed and built it.',
    stage: 'live',
    year: 2025,
    stack: ['Python', 'Gmail API', 'OAuth2'],
    openSource: true,
    links: { github: 'https://github.com/3ncryptor/MailSender' },
    peek: {
      kind: 'terminal',
      lines: [
        '$ python -m venv mail-sender-env',
        '$ pip install -r requirements.txt',
        '$ python -c "import googleapiclient.discovery; print(\'✅ Gmail API ready\')"',
        '✅ Gmail API ready'
      ]
    },
    featured: false,
    order: 7
  },
  {
    slug: 'india-aqi-forecasting',
    name: 'India AQI Forecasting',
    tagline: "Air-quality forecasts for India's cities, a few days ahead.",
    summary:
      "Exploratory analysis of India's air-quality data, plus a model that forecasts PM2.5 for each city a few days ahead. A capstone project, and a question Delhi asks every winter.",
    kind: 'Data science',
    context: 'Capstone · Data science',
    role: 'Built the analysis and the forecasting pipeline.',
    stage: 'archived',
    year: 2026,
    stack: ['Python', 'Pandas', 'scikit-learn'],
    openSource: true,
    links: { github: 'https://github.com/3ncryptor/DVA_Capstone_2' },
    featured: false,
    order: 8
  }
]
