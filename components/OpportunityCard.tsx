"use client";

import Link from "next/link";
import { Opportunity } from "@/lib/types";
import { CostPill, StatusPill } from "./Pill";
import { useAppStore } from "@/lib/store";

export function OpportunityCard({ opp }: { opp: Opportunity }) {
  const saved = useAppStore((s) => s.savedOpportunityIds.includes(opp.id));
  const toggle = useAppStore((s) => s.toggleSavedOpportunity);

  const deadlineLabel = opp.deadline
    ? new Date(opp.deadline).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : opp.rolling
    ? "Rolling"
    : "See source";

  return (
    <article className="card p-5 transition hover:shadow-lift">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={opp.status} />
            <CostPill cost={opp.costBand} />
            {opp.paidFlag && <span className="pill bg-emerald-50 text-emerald-800">Paid</span>}
            {opp.virtualFlag && <span className="pill bg-sky-50 text-sky-800">Virtual</span>}
            <span className="pill bg-ink-100 text-ink-700">
              Grades {opp.minGrade}–{opp.maxGrade}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-semibold leading-snug">
            <Link href={`/opportunities/${opp.id}`} className="hover:text-brand-700">
              {opp.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-ink-600">
            {opp.hostName} · {opp.discipline}
          </p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-ink-500">
            {opp.rolling && opp.status !== "closed" ? "Rolling review" : "Deadline"}
          </div>
          <div className="text-base font-semibold">{deadlineLabel}</div>
          {opp.location && <div className="text-xs text-ink-500">{opp.location}</div>}
        </div>
      </header>

      <p className="mt-3 line-clamp-3 text-sm text-ink-700">{opp.summary}</p>

      {opp.capacityNote && (
        <p className="mt-2 text-xs text-amber-800">Note: {opp.capacityNote}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a
          href={opp.applicationUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="btn-primary"
        >
          Apply on official site
        </a>
        {opp.contactEmail && (
          <a href={`mailto:${opp.contactEmail}`} className="btn-secondary">
            Email: {opp.contactEmail}
          </a>
        )}
        <button
          type="button"
          onClick={() => toggle(opp.id)}
          className="btn-ghost"
          aria-pressed={saved}
        >
          {saved ? "Saved" : "Save"}
        </button>
        <Link href={`/opportunities/${opp.id}`} className="btn-ghost">
          Details
        </Link>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-ink-500">
        <span>
          Verified {new Date(opp.lastVerifiedAt).toLocaleDateString()} ·{" "}
          <a
            href={opp.officialSourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="underline-offset-2 hover:underline"
          >
            Official source
          </a>
        </span>
        <span>Selectivity {"★".repeat(opp.selectivityEstimate)}</span>
      </div>
    </article>
  );
}
