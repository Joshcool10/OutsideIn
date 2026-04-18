"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { computeContext, scoreActivity, scoreAward, summarizeProfile } from "@/lib/scoring";
import { runCoach } from "@/lib/coach";
import { ScoreCard } from "@/components/ScoreCard";
import { ActivityForm } from "@/components/ActivityForm";
import { AwardForm } from "@/components/AwardForm";
import { AICoachPanel } from "@/components/AICoachPanel";

export default function AnalyzePage() {
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);
  const activities = useAppStore((s) => s.activities);
  const awards = useAppStore((s) => s.awards);
  const addActivity = useAppStore((s) => s.addActivity);
  const addAward = useAppStore((s) => s.addAward);
  const removeActivity = useAppStore((s) => s.removeActivity);
  const removeAward = useAppStore((s) => s.removeAward);

  const data = useMemo(() => {
    const ctx = computeContext(profile);
    const activityScores = activities.map((a) => ({ input: a, score: scoreActivity(a, profile, ctx) }));
    const awardScores = awards.map((a) => ({ input: a, score: scoreAward(a, profile, ctx) }));
    const summary = summarizeProfile({ profile, activityScores, awardScores, context: ctx });
    const coach = runCoach({ profile, activities, awards, summary, context: ctx });
    return { ctx, activityScores, awardScores, summary, coach };
  }, [profile, activities, awards]);

  if (!hydrated) {
    return <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">Loading…</div>;
  }
  if (!profile.onboarded) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">Add your context first</h1>
        <p className="mt-2 text-sm text-ink-600">Context powers fair scoring. It only takes a minute.</p>
        <Link href="/onboarding" className="btn-primary mt-6">Start onboarding</Link>
      </div>
    );
  }

  const { activityScores, awardScores, summary, coach } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div>
        <div className="section-title">Analyze my profile</div>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Every item gets two scores, with rubric-traceable reasoning
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-600">
          Absolute prestige shows you how the outside market generally reads each item. The
          context-adjusted score shows how strong your version is given the opportunities you've had.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section id="activities">
          <h2 className="text-lg font-semibold">Activities</h2>
          <p className="text-xs text-ink-500">Up to 10 counts on Common App. Jobs and caregiving are first-class.</p>
          <div className="mt-3 space-y-3">
            {activityScores.map(({ input, score }) => (
              <div key={input.id} className="relative">
                <ScoreCard
                  title={input.title}
                  subtitle={`${input.category} · ${input.role || "participant"} · ${input.hoursPerWeek}h/wk · ${input.level}`}
                  breakdown={score}
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-xs text-ink-500 hover:text-rose-700"
                  onClick={() => removeActivity(input.id)}
                  aria-label={`Remove ${input.title}`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <ActivityForm onAdd={(a) => addActivity(a)} />
          </div>
        </section>

        <section id="awards">
          <h2 className="text-lg font-semibold">Awards & honors</h2>
          <p className="text-xs text-ink-500">Up to 5 academic honors is the Common App norm. Include proof links when you can.</p>
          <div className="mt-3 space-y-3">
            {awardScores.map(({ input, score }) => (
              <div key={input.id} className="relative">
                <ScoreCard
                  title={input.title}
                  subtitle={`${input.category} · ${input.level} · ${input.placement.replace(/_/g, " ")} · ${input.year}`}
                  breakdown={score}
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-xs text-ink-500 hover:text-rose-700"
                  onClick={() => removeAward(input.id)}
                  aria-label={`Remove ${input.title}`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <AwardForm onAdd={(a) => addAward(a)} />
          </div>
        </section>
      </div>

      <div className="mt-10">
        <AICoachPanel output={coach} />
      </div>
    </div>
  );
}
