# Aryan Vibhuti — Personal Portfolio

Personal site for [Aryan Vibhuti](https://aryanvibhuti-dev.vercel.app) — full-stack developer and AI engineer. Built with Next.js 16 (App Router, Turbopack), React 19, and TypeScript, with GSAP/ScrollTrigger and Framer Motion driving the motion layer.

**Live:** [aryanvibhuti-dev.vercel.app](https://aryanvibhuti-dev.vercel.app)

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Motion | GSAP + ScrollTrigger, Framer Motion, Lenis (smooth scroll) |
| Tooling | ESLint (`eslint-config-next`), Vercel (deployment) |

## Features

- **Hero** — dark type-first landing with a `RetracingSvg`-animated logo mark, GSAP-driven role-scramble tagline, and edge rails.
- **"Bio as code" intro** — a `class Aryan:` snippet that types itself in as you scroll, driven 1:1 by scroll position (not a timer), with syntax-colored fields for role, stack, and availability.
- **Adaptive navigation** — a fixed header whose logo and wordmark auto-invert between white and black depending on whether the section currently behind it is dark or light, via an `IntersectionObserver`.
- **Animated icon system** — every interactive SVG (nav icons, social links, CTA arrows) redraws its own stroke on hover/mount through a shared `RetracingSvg` component, documented as a reusable skill in [`.claude/skills/animated-svg-retrace`](.claude/skills/animated-svg-retrace/SKILL.md).
- **Boot-sequence loading screen** — a stroke-traced logo draw-in followed by an authentic systemd-style boot log.
- **Projects** — featured projects on the homepage, full list at [`/projects`](src/app/projects/page.tsx), sourced from a single [`src/data/projects.ts`](src/data/projects.ts).
- **Blog** — [`/blog`](src/app/blog/page.tsx) is a deliberate "coming soon" placeholder pending a v2 CMS/admin panel.
- **Accessibility & performance** — every animation respects `prefers-reduced-motion`; scroll/hover effects animate `transform`/`opacity` only; route changes fade via `template.tsx`.
- **SEO** — `sitemap.ts`, `robots.ts` (with explicit allow rules for AI crawlers), `public/llms.txt`, and JSON-LD `Person` schema in `layout.tsx`.

## Project structure

```
src/
├─ app/                  # Routes (App Router)
│  ├─ page.tsx           # Homepage — composes all sections below
│  ├─ projects/page.tsx  # All projects
│  ├─ blog/page.tsx      # "Coming soon" placeholder
│  ├─ error.tsx / not-found.tsx
│  ├─ template.tsx       # Per-navigation fade transition
│  ├─ sitemap.ts / robots.ts
│  └─ globals.css
├─ components/           # One component per homepage section, plus shared UI
│  ├─ SiteHeader.tsx      # Fixed nav, theme-adaptive logo, menu toggle
│  ├─ NavigationOverlay.tsx
│  ├─ HeroSection.tsx
│  ├─ TextRevealSection.tsx   # The "bio as code" intro
│  ├─ WorksSection.tsx / ProjectCard.tsx
│  ├─ SpecialtiesSection.tsx / ProcessSection.tsx / SkillsSection.tsx
│  ├─ ExperienceSection.tsx / ContactSection.tsx / Footer.tsx
│  ├─ LoadingScreen.tsx / LogoTraceIcon.tsx
│  └─ RetracingSvg.tsx    # Shared stroke-retrace icon primitive
├─ data/projects.ts       # Single source of truth for project content
└─ lib/                   # Small shared utilities
```

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`) |

## Deployment

Deployed on [Vercel](https://vercel.com), tracking the `main` branch.
