# Things I've built (Grok Build)

A public running list of web apps and tools I’ve shipped with **[Grok Build](https://cursor.com)** Cloud Agents — for portfolio, practice, and sharing what I’m learning.

> **How to use this doc:** Add a new section when a project reaches “real code on GitHub + README + tests.” Link the PR or `main`, note stack and outcome, and optionally add a live demo URL when you have one.

---

## 1. WoW Forever — Character Cards

| | |
| --- | --- |
| **Repo** | [WoWforever-cards](https://github.com/colonel311/WoWforever-cards) |
| **Status** | In review — [PR #1](https://github.com/colonel311/WoWforever-cards/pull/1) |
| **Live demo** | [https://colonel311.github.io/WoWforever-cards/](https://colonel311.github.io/WoWforever-cards/) (BYO token; API may require local dev if Blizzard blocks browser CORS) |
| **Built with** | Grok Build Cloud Agent (feature branch + CI) |

### What it is

A casual **character sheet** and **party session guide** for *World of Warcraft: Forever*. Players type **Firstname Surname** (no account system in the app). It pulls **public profile data** from Blizzard’s **Battle.net API** and turns it into concrete “where to go next” suggestions (gear weak spots, zones, dungeons, professions).

### Why I built it

Practice end-to-end: real external API, thoughtful UX for friends who don’t want a full leveling guide but also don’t want to waste a short play session on the wrong zone.

### Technical highlights

- **React + TypeScript + Vite** SPA, **Vitest** tests, **MIT** license  
- Blizzard `profile-forever-us` (realmless character slugs)  
- **IndexedDB** cache, manual refresh with **rate limits** (protect API quota on a public demo)  
- Optional **Node proxy** so Blizzard **client secret** never lives in the browser  
- Dark stone / gold UI; accessibility (keyboard tooltips, banners)

### What I learned

- Designing for **BYO token** (dev) vs **hosted proxy** (friends) without committing secrets  
- Honest labeling when the API has no true item level (computed **gear level** from required level)  
- Party **compatibility rules** (faction hard-fail, level-spread warnings) with a plan still generated when allowed  

### Run it locally

```bash
npm install
npm run dev
```

See the [README](../README.md) for Blizzard token setup and hosting notes.

---

## Template — next project

```markdown
## N. Project name

| | |
| --- | --- |
| **Repo** | link |
| **Status** | shipped / WIP / archived |
| **Live demo** | URL or — |
| **Built with** | Grok Build / stack |

### What it is
One paragraph.

### Why I built it
One sentence.

### Technical highlights
- bullet
- bullet

### What I learned
- bullet
```

---

## About Grok Build

These projects are built with **Cloud Agents in Grok Build**: I describe the goal in chat, the agent implements on a git branch, tests and CI run on GitHub, and I review the PR. Hosting can be GitHub Pages, a small API proxy, or **[Grok Bot Apps](https://docs.grok.com/grok-bot/apps)** when I want managed hosting and App Secrets.

_Last updated: December 2026_