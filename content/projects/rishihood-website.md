:::lead
The Rishihood University website, rebuilt by a student team at DevClub. Applicants use it to find programmes, admissions and campus life. University staff edit the pages themselves through an admin panel, so nobody has to message a developer to change a date.
:::

::chapter[Overview]

## The problem

A university website changes all the time: admissions open and close, programmes are added, events and news come and go. If every change has to go through a developer, the site falls behind. The rebuild had to look right for applicants and also let staff keep it current without us.

## My role

This was a team effort by students at DevClub. My part was the releases and the admin panel.

| Area        | What I did                                               |
| ----------- | -------------------------------------------------------- |
| Releases    | Handled the releases from staging to production          |
| Admin panel | Built the admin panel staff use to edit pages themselves |

:::callout{title="Private code" tone=note}
The code is private, so this write-up covers what is public on the site and my part in it.
:::

::chapter[How it works]

## What the public site covers

The public pages cover undergraduate and PhD admissions, the programmes (including BBA, B.Des, B.Sc Psychology and two B.Tech programmes), the faculty and founding team, campus life, media coverage, blogs and the mandatory disclosures. The site is built with Next.js and TypeScript.

## Getting changes to production

```diagram flow
title: How a change reaches the live site
direction: row
caption: "Figure 1. The release path for code changes from the team. Content changes from staff skip it and go through the admin panel."
steps:
  - { label: "Team change", note: "a new section or a fix" }
  - { label: "Staging", note: "checked before release" }
  - { label: "Production", note: "released to the live site", tone: ok }
```

Content edits do not need this path. Staff change pages through the admin panel, so a new event or an updated admissions notice does not wait for a release.

::chapter[Where it is now]

## Status

The site is live. The current build is at [rishihood-web-update.vercel.app](https://rishihood-web-update.vercel.app). Staff edit it themselves, which was the whole point.
