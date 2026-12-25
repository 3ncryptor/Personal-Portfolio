:::lead
DevStack is a command-line tool, published on npm as `create-devstack-app`, that writes a TypeScript project from the stack you pick. It installs the project, runs its checks and boots it before handing it over, so the first error you see is yours. It is for developers who have wired the same backend pieces by hand more times than they would admit.
:::

:::metrics

- **55** modules, each a folder plus one registry line
- **6** presets, from a plain API to a fullstack monorepo
- **6** checks every project passes before you get it
- **4** package managers: npm, pnpm, yarn and bun
  :::

::chapter[Overview]

## The problem

Most project generators copy a template and stop. You get a folder with packages installed, but the pieces are not connected: the database is not part of the health check, auth does not reach the web app, and nobody has run the tests. The first hour of a new project goes to wiring and fixing things the generator could have done.

I wanted the opposite. The tool should write code that is already connected, then prove it works by running the project's own lint, format, typecheck, test and build, and by booting it and calling `/health`. If any of that fails, you should hear about it from the tool, not find out later.

## My role

| Area           | What I did                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Product        | Wrote the build plan and the decision log that the repository's ADR index is generated from          |
| CLI and engine | Built the resolver, planner, apply step, finish pipeline and the `add` and `remove` commands         |
| Modules        | Wrote the 55 modules: frameworks, databases, ORMs, auth, security middleware, testing, Docker and CI |
| Testing        | Built the unit tests and the end-to-end harness that generates and checks every stack in the matrix  |
| Release        | Set up releases through GitHub Actions with npm provenance, and the website                          |

Two of the 93 commits in the repository come from another contributor; the rest are mine.

::chapter[How it works]

## From a choice to a running project

Generation runs as a pipeline. Nothing touches your disk until the whole plan exists as data.

```diagram flow
title: One run of create-devstack-app
direction: row
caption: "Figure 1. The stages of a run. Files are only written after the full plan renders, and the project is only handed over after its own checks pass."
steps:
  - { label: "Pre-flight", note: "doctor checks Node.js, package managers, git" }
  - { label: "Resolve", note: "src/core/resolver turns choices into an ordered stack" }
  - { label: "Plan", note: "src/core/planner renders every file and command as data" }
  - { label: "Apply", note: "src/core/apply checks paths, stages, writes, installs" }
  - { label: "Verify", note: "lint, format, typecheck, test, build, boot + /health", tone: ok }
```

The wizard asks only the questions that apply to your earlier answers, and ends on a review screen. You can also skip it with `--preset`, `--modules` or `--config stack.json`.

## Modules, slots and the catalog

Every feature is a module: a folder under `src/modules/<language>/<category>/<name>/` that exports a `DevstackModule` and is registered in `src/modules/registry.ts`. A module declares what it provides, what it needs and what it conflicts with. The resolver (`src/core/resolver/index.ts`) expands a selection, then runs every check in one pass: requirements, conflicts, single-select categories, slots and catalog versions. It returns all the problems at once instead of failing on the first.

Modules never patch each other's files. A framework template has named slots, such as `app.imports` and `app.middleware`, and modules fill them with fragments at generation time. That rule is decision D-07 in the log: runtime discovery of middleware with `require` in a `try/catch` is banned. A missing middleware becomes a compile error in the generated project, not a silent no-op.

Versions live in one file, `src/catalog/node.ts`. A test rejects any literal version inside a module, so upgrading a dependency is a one-line change.

## Proving the project works

After install, `src/core/finish/verify.ts` runs the project's own scripts in the order a developer would: `lint`, `format`, `typecheck`, `test`, `build`. The first failure stops the run and prints its output. Then `src/core/finish/boot.ts` starts the app and checks `/health`. A project that did not pass is marked "Not verified" in the summary, and it is never pushed to GitHub.

The same idea applies to the tool itself. The end-to-end harness in `tests/e2e` packs the CLI the way npm publishes it, generates every combination in `tests/e2e/matrix.json` (61 entries), and checks each one: install, required files, lint, format, typecheck, build, and boot with `/health`, security headers and a clean `SIGTERM` exit.

## Changing a project later

`add` and `remove` work on a project you have already edited. `src/core/evolve/reconcile.ts` compares three versions of every file: what DevStack generated, what the stack needs now, and what is on disk.

```diagram decision
title: What add does to one file
caption: "Figure 2. The three-way decision for a single file during add or remove. A file you edited is never overwritten without --force."
root: generated
nodes:
  - { id: generated, question: "Did DevStack generate this file before?", yes: untouched, no: exists }
  - { id: untouched, question: "Is it unchanged since then?", yes: update, no: conflict }
  - { id: exists, question: "Does a file already exist at that path?", yes: conflict, no: create }
leaves:
  - { id: update, label: "Replace it with the new version", tone: ok }
  - { id: create, label: "Create it", tone: ok }
  - { id: conflict, label: "Write <file>.devstack-new next to it for you to merge", tone: neutral }
```

`package.json`, `pnpm-workspace.yaml` and `.env` are merged rather than replaced, and `remove` refuses to take out a module that another one still needs.

## For AI assistants

`create-devstack-app mcp` runs a local MCP server over stdio. An assistant can call `list_modules`, `list_presets`, `validate`, `plan`, `init`, `add_modules` and `remove_modules`. `init` only writes into a new or empty folder given as an absolute path, and the other tools follow the same rules as the commands.

::chapter[Decisions]

## What I learned

### Generate a running system, not a folder of packages

The cheaper option was a template copier with a dependency list. I chose to generate wired code and verify it (decision D-26), because the point of the tool is the hour of wiring it saves. That choice is expensive: every module combination has to actually work, which is why the e2e matrix exists and why breadth is capped at two to four fully integrated options per axis (D-23), with no "community, untested" tier.

### Slots at generation time, not discovery at runtime

Modules could have added middleware by having the generated app look for optional packages at startup. That hides failures. Slots move composition to generation time, so the output is plain code you can read, and a broken combination fails the typecheck during verification instead of in production.

### Never overwrite the user's work

`--yes` never overwrites (D-17). `--force` copies originals to a backup directory first. Files are staged in a temp directory and copied in only after the plan renders. Paths outside the project and symlinks are refused before anything is written. A scaffolding tool runs in folders people care about, so I treated "do no damage" as a hard rule rather than a flag.

### One package until there is a reason to split

DevStack ships as a single npm package with an internal module system (D-01, D-02). Loading third-party modules is deferred until after 1.0. Splitting early would have meant designing a public plugin contract before I knew which parts of the module shape were stable.

::chapter[Where it is now]

## Status

DevStack is live. Version 1.0.1 is on npm as `create-devstack-app`, built and published from a tagged commit by GitHub Actions with npm provenance. The website at [devstack-app-delta.vercel.app](https://devstack-app-delta.vercel.app) has a browser builder that writes the command for you, and a page for every module.

```bash
npx create-devstack-app my-app
```

Some work is parked until after 1.0, including external modules and more services. The decision log in [docs/adr](https://github.com/3ncryptor/DevStack/blob/main/docs/adr/README.md) lists what was considered and why, which is mostly a record of things I talked myself out of.

- Code: [github.com/3ncryptor/DevStack](https://github.com/3ncryptor/DevStack)
- Package: [npmjs.com/package/create-devstack-app](https://www.npmjs.com/package/create-devstack-app)
