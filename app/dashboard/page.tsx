"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { computeContext, scoreActivity, scoreAward, summarizeProfile } from "@/lib/scoring";
import { runCoach } from "@/lib/coach";
import { ScoreCard } from "@/components/ScoreCard";
import { OpportunityCard } from "@/components/OpportunityCard";
import { computeFit } from "@/lib/fit";
import { OPPORTUNITIES } from "@/data/opportunities";

export default function DashboardPage() {
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);
  const activities = useAppStore((s) => s.activities);
  const awards = useAppStore((s) => s.awards);

  const data = useMemo(() => {
    const ctx = computeContext(profile);
    const activityScores = activities.map((a) => ({ input: a, score: scoreActivity(a, profile, ctx) }));
    const awardScores = awards.map((a) => ({ input: a, score: scoreAward(a, profile, ctx) }));
    const summary = summarizeProfile({ profile, activityScores, awardScores, context: ctx });
    const coach = runCoach({ profile, activities, awards, summary, context: ctx });
    const matched = OPPORTUNITIES.filter((o) => o.status !== "closed")
      .map((o) => ({ opp: o, fit: computeFit(o, profile, ctx) }))
      .sort((a, b) => b.fit.score - a.fit.score)
      .slice(0, 4);
    return { ctx, activityScores, awardScores, summary, coach, matched };
  }, [profile, activities, awards]);

  if (!hydrated) {
    return <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">Loading…</div>;
  }

  if (!profile.onboarded) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">Finish onboarding to see your dashboard</h1>
        <p className="mt-2 text-sm text-ink-600">
          We need a bit of context first so your scores are fair and accurate.
        </p>
        <Link href="/onboarding" className="btn-primary mt-6">
          Start onboarding
        </Link>
      </div>
    );
  }

  const { summary, coach, matched, ctx, activityScores, awardScores } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="section-title">Dashboard</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Your profile at a glance</h1>
          <p className="mt-1 text-sm text-ink-600">
            This tool is advisory. Scores below are not admissions metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/analyze" className="btn-primary">
            Add or edit activities
          </Link>
          <Link href="/opportunities" className="btn-secondary">
            Opportunities
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Strength summary */}
        <section className="card p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="section-title">Profile strength</div>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-5xl font-semibold tracking-tight">
                  {summary.adjusted.toFixed(0)}
                </span>
                <span className="text-sm text-ink-500">/100 context-adjusted</span>
              </div>
              <div className="mt-1 text-xs text-ink-500">
                Absolute {summary.absolute.toFixed(0)} · Similar-opportunity cohort{" "}
                {summary.cohortPercentileLike.toFixed(0)}
              </div>
            </div>
            <div className="rounded-xl bg-ink-50 p-3 text-xs text-ink-700">
              <div className="font-semibold">Access profile: {ctx.accessProfile.replace(/_/g, " ")}</div>
              <div className="mt-1 text-ink-500">Cohort: {ctx.cohortLabel}</div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="section-title">Strengths</div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {coach.strengths.length === 0 && (
                  <li className="text-ink-500">Add a few activities to see strengths.</li>
                )}
                {coach.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-600">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="section-title">Gaps</div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {coach.gaps.length === 0 && (
                  <li className="text-ink-500">No obvious gaps — keep deepening.</li>
                )}
                {coach.gaps.map((g, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-600">!</span>
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {summary.themes.length > 0 && (
            <div className="mt-6">
              <div className="section-title">Strongest themes</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {summary.themes.map((t) => (
                  <span key={t} className="pill bg-brand-50 capitalize text-brand-800">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Coach summary */}
        <section className="card p-6">
          <div className="section-title">AI Coach summary</div>
          <ul className="mt-3 space-y-2 text-sm text-ink-700">
            {coach.summary.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <div className="font-semibold">Guardrails</div>
            <ul className="mt-1 list-disc pl-4">
              {coach.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
          <Link href="/analyze#coach" className="btn-secondary mt-4 w-full justify-center">
            Open full coach
          </Link>
        </section>
      </div>

      {/* Top items */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Top activities</h2>
            <Link href="/analyze#activities" className="text-sm text-brand-700">
              Edit →
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {activityScores.length === 0 && (
              <div className="card p-5 text-sm text-ink-600">
                No activities yet.{" "}
                <Link href="/analyze#activities" className="text-brand-700">
                  Add your first →
                </Link>
              </div>
            )}
            {activityScores
              .sort((a, b) => b.score.adjusted - a.score.adjusted)
              .slice(0, 3)
              .map(({ input, score }) => (
                <ScoreCard
                  key={input.id}
                  title={input.title}
                  subtitle={`${input.category} · ${input.role || "participant"} · ${input.hoursPerWeek}h/wk`}
                  breakdown={score}
                  compact
                />
              ))}
          </div>
        </section>
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Top awards</h2>
            <Link href="/analyze#awards" className="text-sm text-brand-700">
              Edit →
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {awardScores.length === 0 && (
              <div className="card p-5 text-sm text-ink-600">
                No awards yet.{" "}
                <Link href="/analyze#awards" className="text-brand-700">
                  Add your first →
                </Link>
              </div>
            )}
            {awardScores
              .sort((a, b) => b.score.adjusted - a.score.adjusted)
              .slice(0, 3)
              .map(({ input, score }) => (
                <ScoreCard
                  key={input.id}
                  title={input.title}
                  subtitle={`${input.category} · ${input.level} · ${input.placement.replace(/_/g, " ")}`}
                  breakdown={score}
                  compact
                />
              ))}
          </div>
        </section>
      </div>

      {/* Matched opportunities */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Opportunities that match you</h2>
            <p className="text-xs text-ink-500">
              Ranked by fit with your context, interests, and preferences.
            </p>
          </div>
          <Link href="/opportunities" className="btn-ghost">
            See all →
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {matched.map(({ opp }) => (
            <OpportunityCard key={opp.id} opp={opp} />
          ))}
        </div>
      </section>
    </div>
  );
}
