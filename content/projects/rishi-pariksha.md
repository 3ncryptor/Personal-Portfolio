:::lead
Rishi Pariksha is the admissions test for Rishihood University, taken in a browser. Candidates go through a system check and an ID photo, sit a proctored exam, and end up on a merit list. Staff build the tests, invigilate, grade and publish the merit lists from one console. It decides who gets in, so it does not get to have a bad day.
:::

::chapter[Overview]

## The problem

An admissions test has two groups of users who want opposite things from the browser. Candidates need the exam to be easy to start and hard to break: it has to work on the laptop they have, at home, without an install. The university needs the result to be trustworthy, which means the same browser has to be hard to cheat in.

## My role

The platform is a university project with a staff console and a candidate side. I built the candidate side of the exam.

| Area           | What I did                                                                  |
| -------------- | --------------------------------------------------------------------------- |
| Candidate exam | Built the side candidates use, from the system check to submitting the exam |

:::callout{title="Private code" tone=note}
The code is private, so this write-up covers what the platform does rather than how it is built.
:::

::chapter[How it works]

## What a candidate goes through

```diagram flow
title: A candidate's path through the test
direction: row
caption: "Figure 1. The steps a candidate takes, as described on the project page. The staff console handles everything after submission."
steps:
  - { label: "System check", note: "the browser and device are checked first" }
  - { label: "ID photo", note: "the candidate's identity is captured" }
  - { label: "Proctored exam", note: "taken in the browser" }
  - { label: "Merit list", note: "published by staff after grading", tone: ok }
```

Most of the work on my side was the balance described above: making a browser exam hard to cheat on while keeping it easy to take.

The stack is TypeScript throughout, with a Next.js front end, an Express API, Prisma and PostgreSQL.

::chapter[Where it is now]

## Status

Rishi Pariksha is live and runs admissions at Rishihood University. The staff console is at [exam-admin.rishihood.edu.in](https://exam-admin.rishihood.edu.in) and needs a staff login, so for most people it is a very well-built login page.
