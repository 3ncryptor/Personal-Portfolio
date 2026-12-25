:::lead
AlgoLedger is a browser extension that commits every accepted LeetCode submission to a GitHub repository you own, with the problem, your code and a README. There is no server in between, so there is nothing to trust and nothing to shut down. It is for people who solve a problem a day and want proof that outlives the streak counter.
:::

:::metrics

- **0** servers: the browser talks to LeetCode and GitHub directly
- **1** commit for each accepted submission
- **38** test files across the extension and its packages
  :::

::chapter[Overview]

## The problem

Months of LeetCode practice usually live only on LeetCode. Your old approaches are hard to search, and none of it shows up anywhere you control. Existing sync tools tend to either dump files without structure or route your code and token through a service someone has to keep running.

I wanted an archive that would outlive any service of mine. The answer was to use GitHub itself as the database. Each accepted solution becomes a normal commit in a plain git repository, so the data is readable without the extension and stays put if the extension disappears.

## My role

| Area      | What I did                                                                            |
| --------- | ------------------------------------------------------------------------------------- |
| Design    | Wrote the build plan and chose the zero-backend architecture                          |
| Extension | Built the network capture, the sync and retry engines, onboarding, popup and settings |
| Packages  | Built the generators, the GitHub client and the schemas in `packages/`                |
| Website   | Built the landing site in `apps/web`                                                  |

Two outside contributors added a Firefox build pipeline and expanded the README's setup guide.

::chapter[How it works]

## From "Accepted" to a commit

The extension never asks LeetCode for anything extra during a submission. It watches the requests the page already makes.

```diagram flow
title: One accepted submission
direction: row
caption: "Figure 1. The path of a submission. The page's own fetch and XHR calls are observed, and the background worker turns an accepted result into one commit."
steps:
  - { label: "Submit on LeetCode", note: "the page calls submit, then check" }
  - { label: "Observe", note: "src/injected patches fetch and XHR" }
  - { label: "Queue", note: "src/background/queue.ts" }
  - { label: "Plan", note: "planAcceptedSubmission builds the files" }
  - { label: "Commit", note: "one commit through the Git Data API", tone: ok }
```

`src/injected/patch-fetch.ts` wraps `window.fetch`. It checks the response URL against three patterns in `url-patterns.ts` (submit, check and GraphQL) before doing anything else, so the clone and JSON parse only happen for the few requests that matter. Errors inside the observer are swallowed on purpose: watching a request must never change what the page gets back. A content script, `src/content/bridge.ts`, passes the captured result to the background service worker.

## What lands in the repository

`packages/generators/src/plan-accepted-submission.ts` is a pure function. Given the problem, the submission and the current repository state, it returns every file to write and the commit message.

```diagram anatomy
title: The files in one commit
caption: "Figure 2. What a single accepted submission writes. The problem folder holds the human-readable files; the index files keep the browsable catalogue up to date."
parts:
  - { label: "leetcode/<folder>/README.md", value: "description, examples, constraints" }
  - { label: "leetcode/<folder>/solution.<ext>", value: "your accepted code", highlight: true }
  - { label: "leetcode/<folder>/metadata.json", value: "difficulty, topics, runtime, memory" }
  - { label: "index files", value: "stats, topics, languages, problems" }
  - { label: "LeetCode README", value: "browse by number, difficulty, topic, language" }
```

If you solve the same problem again in a different language, the plan deletes the old solution file and moves the problem in the language index. New problems get `feat(leetcode): solve <folder>`, and repeats get `feat(leetcode): update <folder>`.

## Writing to GitHub

The GitHub client in `packages/github/src/client.ts` writes all files as one commit using the Git Data API: it reads the branch ref and base commit, creates a blob per file, builds a tree on top of the base tree, creates the commit and moves the ref. A brand-new empty repository has no ref to build on, so the first file goes through the Contents API, and the rest follow as a normal commit.

## When GitHub says no

Syncs can fail: the network drops, the token expires, or two commits race on the same branch. Two things handle that. All attempts go through one promise chain in `src/background/sync-engine.ts`, so only one commit is ever in flight and they never race each other. Failed attempts follow a three-phase schedule in `retry-engine.ts`.

```diagram timeline
title: Retry schedule for a failed sync
caption: "Figure 3. The retry phases from retry-engine.ts. Later phases use chrome.alarms, so a retry survives the service worker being shut down."
events:
  - { date: "Phase 1", label: "5 attempts", note: "right away, 2 s apart" }
  - { date: "Phase 2", label: "10 attempts", note: "30 minutes apart" }
  - { date: "Phase 3", label: "10 attempts", note: "2 hours apart" }
  - { date: "After that", label: "Marked failed", note: "with a notification and a manual retry" }
```

::chapter[Decisions]

## What I learned

### GitHub as the database

The alternative was a small backend that stores submissions and pushes to GitHub. That would mean holding users' tokens and code on a server and keeping it running forever. With no backend, the token goes from the browser straight to GitHub and nowhere else, and the archive is a plain repository the user already owns.

### Observe the page instead of scraping it

Reading the page's own network responses gives structured data (verdict, runtime, memory, code) without parsing HTML that changes whenever LeetCode redesigns. The cost is patching `fetch` and XHR in the page, which is why the URL pre-filter and the "never affect the real request" rule matter.

### A monorepo with pure packages

The extension sits in `apps/extension`, and the logic that does not need a browser (adapters, generators, the GitHub client, Zod schemas) lives in `packages/`. Generators are pure functions, so most of the behaviour is tested without a browser. The platform adapter interface is also where other sites would plug in; Codeforces and HackerRank are listed as open issues.

::chapter[Where it is now]

## Status

AlgoLedger is live for LeetCode. For now you build it from the repository and load it unpacked in a Chromium browser, which is a fair filter for the audience. The website at [algoledger-rouge.vercel.app](https://algoledger-rouge.vercel.app) explains how it works. The open issues ask for more platform adapters, a better popup and more tests.

- Code: [github.com/3ncryptor/AlgoLedger](https://github.com/3ncryptor/AlgoLedger)
