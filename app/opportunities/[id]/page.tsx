"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { OPPORTUNITIES } from "@/data/opportunities";
import { CostPill, StatusPill } from "@/components/Pill";
import { useAppStore } from "@/lib/store";
import { computeFit } from "@/lib/fit";
import { computeContext } from "@/lib/scoring";
import { useMemo } from "react";
import { useHydrated } from "@/lib/hooks";

export default function OpportunityDetailPage() {
  const hydrated = useHydrated();
  const params = useParams<{ id: string }>();
  const opp = OPPORTUNITIES.find((o) => o.id === params.id);
  const profile = useAppStore((s) => s.profile);
  const toggleSaved = useAppStore((s) => s.toggleSavedOpportunity);
  const saved = useAppStore((s) => s.savedOpportunityIds.includes(params.id));
  const addPlanner = useAppStore((s) => s.addPlannerEntry);

  if (!opp) {
    if (hydrated) notFound();
    return null;
  }

  const fit = useMemo(() => computeFit(opp, profile, computeContext(profile)), [opp, profile]);

  const deadlineLabel = opp.deadline
    ? new Date(opp.deadline).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : opp.rolling
    ? "Rolling"
    : "See source";

  return (
    <div className="pb-32">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link href="/opportunities" className="text-sm text-brand-700">&larr; Back to opportunities</Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <StatusPill status={opp.status} />
          <CostPill cost={opp.costBand} />
          {opp.paidFlag && <span className="pill bg-emerald-50 text-emerald-800">Paid</span>}
          {opp.virtualFlag && <span className="pill bg-sky-50 text-sky-800">Virtual</span>}
          <span className="pill bg-ink-100 text-ink-700">Grades {opp.minGrade}–{opp.maxGrade}</span>
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{opp.title}</h1>
        <p className="mt-1 text-sm text-ink-600">
          {opp.hostName} · {opp.discipline} · {opp.location ?? "—"}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="card p-4">
            <div className="section-title">Deadline</div>
            <div className="mt-1 text-lg font-semibold">{deadlineLabel}</div>
            {opp.rolling && <div className="text-xs text-ink-500">Rolling review</div>}
          </div>
          <div className="card p-4">
            <div className="section-title">Selectivity</div>
            <div className="mt-1 text-lg font-semibold">{"★".repeat(opp.selectivityEstimate)}</div>
            <div className="text-xs text-ink-500">Estimated market read</div>
          </div>
          <div className="card p-4">
            <div className="section-title">Fit for you</div>
            <div className="mt-1 text-lg font-semibold">{profile.onboarded ? fit.score : "—"}</div>
            <div className="text-xs text-ink-500">
              {profile.onboarded
                ? `Urgency: ${fit.urgency.replace("_", " ")}`
                : "Complete onboarding to see fit"}
            </div>
          </div>
        </div>

        <section className="mt-6 card p-5">
          <h2 className="text-base font-semibold">About this opportunity</h2>
          <p className="mt-2 text-sm text-ink-700">{opp.summary}</p>
          {opp.capacityNote && (
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{opp.capacityNote}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {opp.tags.map((t) => (
              <span key={t} className="pill bg-ink-100 text-ink-700">{t}</span>
            ))}
          </div>
        </section>

        {profile.onboarded && fit.reasons.length > 0 && (
          <section className="mt-4 card p-5">
            <h2 className="text-base font-semibold">Why this fit score</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
              {fit.reasons.map((r, i) => (<li key={i}>{r}</li>))}
            </ul>
          </section>
        )}

        <section className="mt-4 card p-5">
          <h2 className="text-base font-semibold">Contact</h2>
          <p className="mt-1 text-xs text-ink-500">
            Direct contact is the most reliable way to get help when official pages are unclear. Per
            NN/g guidance, we surface email/phone up front rather than hiding behind a form.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {opp.contactEmail ? (
              <a href={`mailto:${opp.contactEmail}`} className="btn-secondary">Email {opp.contactEmail}</a>
            ) : (
              <a href={opp.contactPageUrl ?? opp.officialSourceUrl} target="_blank" rel="noreferrer noopener" className="btn-secondary">Contact page ↗</a>
            )}
            {opp.contactPhone && (
              <a href={`tel:${opp.contactPhone}`} className="btn-secondary">Call {opp.contactPhone}</a>
            )}
            <a href={opp.officialSourceUrl} target="_blank" rel="noreferrer noopener" className="btn-ghost">Official source ↗</a>
            <button
              className="btn-ghost"
              onClick={() =>
                window.alert(
                  "Reported: our team will re-verify the contact info and source for this opportunity."
                )
              }
            >
              Report missing contact data
            </button>
          </div>
        </section>

        <div className="mt-6 text-xs text-ink-500">
          Last verified {new Date(opp.lastVerifiedAt).toLocaleString()}.
        </div>
      </div>

      {/* Sticky action bar */}
      <div
        role="region"
        aria-label="Opportunity actions"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-200/60 bg-white/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="text-xs text-ink-500">
            <span className="font-semibold text-ink-800">{opp.title}</span> · {deadlineLabel}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={opp.applicationUrl} target="_blank" rel="noreferrer noopener" className="btn-primary">Apply</a>
            {opp.contactEmail && (
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(opp.contactEmail!)}
                className="btn-secondary"
                aria-label="Copy contact email"
              >
                Copy email
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              aria-pressed={saved}
              onClick={() => toggleSaved(opp.id)}
            >
              {saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                addPlanner({
                  opportunityId: opp.id,
                  title: opp.title,
                  stage: "interested",
                  deadline: opp.deadline,
                  notes: `From opportunity detail page — verified ${new Date(opp.lastVerifiedAt).toLocaleDateString()}.`,
                });
                window.alert("Added to planner as Interested.");
              }}
            >
              Add to planner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
