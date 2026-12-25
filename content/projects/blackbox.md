:::lead
BlackBox is a learning platform from DevClub where any link on the web can become part of a course. Students work through playlists and curriculums and track their progress as they go, and students across the college use it. The internet already had the lectures. It was missing the syllabus.
:::

::chapter[Overview]

## The problem

Good learning material is spread across the web: videos, articles, docs, repositories. Most course tools only accept their own content or a single source such as YouTube. BlackBox lets a course point at any URL, so a curriculum can use the best resource for each topic, and still track each student's progress through it.

## My role

BlackBox is a DevClub team project. I worked on four parts of it.

| Area      | What I did                                                          |
| --------- | ------------------------------------------------------------------- |
| Catalogue | Worked on the catalogue of playlists, curriculums and organisations |
| Search    | Worked on search across the catalogue                               |
| Analytics | Worked on learning analytics and GitHub analytics                   |
| Security  | Did a round of security hardening                                   |

:::callout{title="Private code" tone=note}
The code is private, so this write-up covers what is public on the site and my part in it.
:::

::chapter[How it works]

## What students see

The public site has three sections: playlists, curriculums from partner organisations, and the organisations themselves. Lessons are paired with projects, and a student's coding activity, completed curriculums and progress are shown in one place.

```diagram radius
title: The parts of BlackBox
caption: "Figure 1. The platform's public areas, with the parts I worked on around them."
center: "A student's progress"
rings:
  - { label: "Content", items: ["Playlists", "Curriculums", "Organisations"] }
  - { label: "My parts", items: ["Catalogue", "Search", "Analytics", "GitHub analytics", "Security hardening"] }
```

The stack is TypeScript with a Next.js front end, an Express API, PostgreSQL and Redis.

::chapter[Where it is now]

## Status

BlackBox is live at [blackbox.devclubxnst.com](https://blackbox.devclubxnst.com). More curriculums and playlists from partner organisations are on the way, according to the home page.
