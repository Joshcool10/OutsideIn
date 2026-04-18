import Link from "next/link";
import { OPPORTUNITIES } from "@/data/opportunities";
import { StatusPill, CostPill, TierPill } from "@/components/Pill";

const SAMPLE_IDS = ["brown-precollege-2026", "ucla-scipplus-2026", "congressional-app-2026"];

export default function LandingPage() {
  const samples = OPPORTUNITIES.filter((o) => SAMPLE_IDS.includes(o.id));

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-hero-gradient">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <div className="pill bg-white/80 text-brand-700 shadow-soft">
              Context before prestige
            </div>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Your out-of-school profile,{" "}
              <span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent">
                judged fairly.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-700">
              OutsideIn evaluates your activities and awards the way holistic admissions actually
              works — separating <strong>absolute prestige</strong> from{" "}
              <strong>context-adjusted strength</strong>, so jobs, caregiving, and self-directed
              work count as first-class commitments.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/onboarding" className="btn-primary">
                Start my profile
              </Link>
              <Link href="/opportunities" className="btn-secondary">
                Browse live opportunities
              </Link>
              <Link href="/rankings" className="btn-ghost">
                See the rankings catalog →
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 text-sm">
              <div>
                <dt className="text-ink-500">Activities ranked</dt>
                <dd className="text-2xl font-semibold">10+</dd>
              </div>
              <div>
                <dt className="text-ink-500">Awards ranked</dt>
                <dd className="text-2xl font-semibold">5+</dd>
              </div>
              <div>
                <dt className="text-ink-500">Live opportunities</dt>
                <dd className="text-2xl font-semibold">{OPPORTUNITIES.length}</dd>
              </div>
            </dl>
          </div>

          {/* Sample score preview */}
          <div className="relative">
            <div className="card p-6">
              <div className="section-title">Score preview</div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <TierPill tier="A" />
                  <h3 className="mt-2 text-lg font-semibold">Neighborhood tutoring collective</h3>
                  <p className="text-xs text-ink-500">
                    Self-directed · 8 hrs/wk · Grades 10–12 · Local
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500">
                    Context-adjusted
                  </div>
                  <div className="text-4xl font-semibold tracking-tight">82</div>
                  <div className="text-[11px] text-ink-500">
                    Absolute 71 <span className="text-emerald-700">· +11 context</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                {[
                  ["Impact", 0.82],
                  ["Initiative", 0.88],
                  ["Commitment", 0.76],
                  ["Scope", 0.4],
                  ["Evidence", 0.6],
                ].map(([k, v]) => (
                  <div key={k as string} className="flex items-center gap-2">
                    <span className="w-20 text-ink-600">{k as string}</span>
                    <div className="h-1.5 flex-1 rounded-full bg-ink-200/70">
                      <div
                        className="h-1.5 rounded-full bg-brand-500"
                        style={{ width: `${(v as number) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-brand-50 p-3 text-xs text-brand-800">
                Coach suggestion: Ship a 1-page impact report (students served, hours taught, testimonials)
                — this lifts Evidence and could qualify you for the Princeton Prize in Race Relations
                or a local community award.
              </p>
            </div>
            <div className="pointer-events-none absolute -right-6 -top-6 hidden h-24 w-24 rounded-full bg-accent-500/20 blur-2xl lg:block" />
            <div className="pointer-events-none absolute -bottom-6 -left-6 hidden h-24 w-24 rounded-full bg-brand-500/20 blur-2xl lg:block" />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-title">How it works</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Show me where I am, why I'm here, and what to do next.
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "1. Share your context",
              body:
                "Grade, ZIP, school setting, and time constraints. Income and first-gen are always optional.",
            },
            {
              title: "2. Add commitments",
              body:
                "Activities, awards, jobs, caregiving, self-directed work. All first-class, all scored.",
            },
            {
              title: "3. Get two scores per item",
              body:
                "An absolute prestige read for the market, plus a context-adjusted strength read for your cohort.",
            },
            {
              title: "4. Act on next steps",
              body:
                "Coach names the top 3 gaps and 3 near-term moves, each traceable to the rubric.",
            },
            {
              title: "5. Apply fast",
              body:
                "Every opportunity card exposes direct apply links and contact info — no dead ends.",
            },
            {
              title: "6. Track in your planner",
              body:
                "Stages from Interested to Accepted. Deadlines stay visible. No application lock-in.",
            },
          ].map((step) => (
            <div key={step.title} className="card p-5">
              <div className="text-sm font-semibold text-brand-700">{step.title}</div>
              <p className="mt-1.5 text-sm text-ink-700">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE OPPORTUNITIES */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="section-title">Live opportunity feed</div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              What's open right now
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              Verified against official program pages on April 17, 2026.
            </p>
          </div>
          <Link href="/opportunities" className="btn-secondary">
            See all opportunities
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {samples.map((opp) => (
            <article key={opp.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={opp.status} />
                <CostPill cost={opp.costBand} />
                {opp.paidFlag && <span className="pill bg-emerald-50 text-emerald-800">Paid</span>}
                {opp.virtualFlag && <span className="pill bg-sky-50 text-sky-800">Virtual</span>}
              </div>
              <h3 className="mt-2 text-lg font-semibold">{opp.title}</h3>
              <p className="mt-1 text-xs text-ink-500">{opp.hostName}</p>
              <p className="mt-3 line-clamp-3 text-sm text-ink-700">{opp.summary}</p>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-ink-500">
                  {opp.deadline
                    ? `Deadline ${new Date(opp.deadline).toLocaleDateString()}`
                    : opp.rolling
                    ? "Rolling"
                    : "See source"}
                </span>
                <Link href={`/opportunities/${opp.id}`} className="font-medium text-brand-700">
                  Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="section-title">Product principles</div>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                Built on what admissions offices actually say.
              </h2>
              <p className="mt-3 text-ink-700">
                Common App says up to 10 activities — including jobs and family responsibilities.
                Yale says most admitted students don't have national awards. MIT asks only for the
                activities that matter to you. We built scoring around that reality, not around a
                prestige arms race.
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                "Context before prestige",
                "Explain every score",
                "Don't punish students for limited access",
                "Jobs and caregiving are first-class",
                "Separate absolute vs context-adjusted",
                "Keep actions closer than analysis",
              ].map((p) => (
                <li key={p} className="card flex items-start gap-3 p-4 text-sm">
                  <span
                    aria-hidden
                    className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700"
                  >
                    ✓
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
