# Aryan Vibhuti: portfolio v2

A single Next.js app, first scaffolded with [create-devstack-app](https://github.com/3ncryptor/DevStack) 1.0.1. The full plan is in `buildPlan.md` (kept local for now).

## Stack

Next.js 16.5 (App Router, Cache Components, React Compiler) · React 19 · TypeScript 6 · Tailwind CSS 4 · Zod 4 · Vitest · ESLint · Prettier · GitHub Actions

## Getting started

Needs Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
```

## Scripts

| Script         | Runs                           |
| -------------- | ------------------------------ |
| `dev`          | `next dev`                     |
| `build`        | `next build`                   |
| `start`        | `next start`                   |
| `typecheck`    | `next typegen && tsc --noEmit` |
| `test`         | `vitest run`                   |
| `lint`         | `eslint .`                     |
| `format`       | `prettier . --check`           |
| `format:write` | `prettier . --write`           |

## Layout

- `src/`: the app (`app/`, `features/`, `components/`, `hooks/`, `lib/`, `types/`)
- `content/`: site content until the backend phase, read only through `src/features/*/queries.ts`
- `tests/`: unit tests
