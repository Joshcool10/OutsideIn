# OutsideIn

A web app that evaluates extracurricular activities and awards for college applications
using a **context-aware** scoring model. It focuses only on the out-of-class part of a
student's profile — not the whole college application — and it explicitly separates
**absolute prestige** from **context-adjusted strength**.

## Why this exists

Official admissions guidance is clear and consistent:

- Common App says applicants can report up to 10 activities — *including jobs and family responsibilities* — plus up to 5 academic honors.
- Yale says most admitted students do **not** have national or international awards; what matters most is impact at your own level.
- MIT notes that some students have significant family, work, or other obligations that shape what they can do — and there are no "right" answers.
- The UC system and College Board holistic-review guidance both say accomplishments should be judged in light of the opportunities available.

A Common App research brief on ~860,000 applicants shows raw activity counts, leadership
roles, and excellence awards differ sharply by race and socioeconomic status — while, for
any given activity, students across groups are much closer in their likelihood of showing
leadership or excellence than a naive leaderboard would suggest.

OutsideIn is built around that reality. Every score is shown in two layers:

- **Absolute prestige** — how the outside market generally reads an activity/award.
- **Context-adjusted strength** — how strong your version is given access, time, and income constraints.

Context never turns weak work into strong work, but it does stop the system from punishing
students for opportunities they never had.

## Scope

OutsideIn is **not** a chancing tool, an essay editor, or an application manager.

It is a strategy layer for:

- activities, projects, jobs, family responsibilities, service, competitions, research,
  arts, entrepreneurship, and awards — all first-class.
- finding and applying to live programs with direct contact info surfaced up front.

## Stack

- **Next.js 14** App Router with **TypeScript**
- **Tailwind CSS** design system
- **Zustand** for client state, persisted to `localStorage`
- Deterministic scoring engine (`lib/scoring.ts`)
- Opportunity fit engine (`lib/fit.ts`)
- Rubric-traceable coach stand-in (`lib/coach.ts`) — drop in an LLM call later without
  changing callers.

The MVP stores all profile data **locally in the browser**. No backend is required to run
the experience. For production you'd swap in:

- Postgres + Prisma for persistence
- Background jobs for deadline refresh
- An LLM for the coach with the guardrails already enforced in `runCoach`
- A scraper tier for the official-source opportunity feed

## Running it

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Pages

| Path | What's there |
|---|---|
| `/` | Landing: hero, how it works, sample score, live opportunity preview |
| `/onboarding` | 4-step onboarding (basics, optional context, interests/narrative, preferences) |
| `/dashboard` | Profile strength, strengths/gaps, top items, matched opportunities, coach summary |
| `/analyze` | Add/edit activities and awards with live scoring, rubric breakdowns, and coach |
| `/rankings` | Filterable catalog of activity/award pathways with tier, selectivity, cost |
| `/opportunities` | Live feed with sticky filter bar, sort by fit/deadline/selectivity |
| `/opportunities/[id]` | Detail page with sticky contact + apply bar |
| `/planner` | Application stages from Interested to Accepted, plus personal deadlines |

## Scoring model (summary)

Activities — weighted to 100:

- Impact 22, Initiative 16, Commitment 14, Leadership 10, Prestige 12, Scope 8, Evidence 8, Narrative fit 5, Major fit 3

Awards — weighted to 100:

- Prestige 28, Level 18, Selectivity 18, Rarity 6, Placement 10, Evidence 10, Narrative 5, Major fit 5

Context uplift is:

- earned from demonstrated initiative/impact/commitment,
- capped (activity cap higher than award cap by design),
- disclosed as a separate "+X context" line on every score card,
- never enough to turn weak work into strong work.

## Accessibility

- Keyboard navigable (skip link, tab order, visible focus states).
- Reduced motion respected.
- Semantic landmarks and labels.
- Contrast-safe Tailwind palette.

## Privacy and compliance notes

- Income and first-generation status are **always optional**.
- Profile data is stored locally in the browser in this MVP.
- School-integrated workflows (FERPA-covered education records) would live in a separate
  compliance tier with written agreements, consent, and retention controls.
- COPPA rules apply to anyone under 13; the MVP is targeted at grades 8–12 with age
  gating assumed at signup in a production deployment.

## Disclaimers

- This tool is advisory and does not predict admission outcomes.
- Deadlines and availability can change. Always verify on the official source page.
- Context-adjusted scores are designed for fairness and are not official admissions metrics.
