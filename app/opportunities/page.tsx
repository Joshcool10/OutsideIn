"use client";

import { useMemo, useState } from "react";
import { OPPORTUNITIES } from "@/data/opportunities";
import { OpportunityCard } from "@/components/OpportunityCard";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { computeContext } from "@/lib/scoring";
import { computeFit } from "@/lib/fit";
import type { Discipline, OpportunityStatus } from "@/lib/types";

const STATUSES: ("all" | OpportunityStatus)[] = [
  "all",
  "open",
  "closing_soon",
  "rolling",
  "waitlist",
  "closed",
];
const DISCIPLINES: ("all" | Discipline)[] = [
  "all",
  "research",
  "math",
  "computing",
  "engineering",
  "debate",
  "humanities",
  "writing",
  "arts",
  "music",
  "business",
  "service",
  "civic",
  "athletics",
  "interdisciplinary",
];

export default function OpportunitiesPage() {
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);

  const [status, setStatus] = useState<(typeof STATUSES)[number]>("all");
  const [discipline, setDiscipline] = useState<(typeof DISCIPLINES)[number]>("all");
  const [virtualOnly, setVirtualOnly] = useState(false);
  const [paidOnly, setPaidOnly] = useState(false);
  const [lowCostOnly, setLowCostOnly] = useState(false);
  const [sort, setSort] = useState<"fit" | "deadline" | "selectivity">("fit");
  const [q, setQ] = useState("");

  const ctx = useMemo(() => computeContext(profile), [profile]);

  const items = useMemo(() => {
    const withFit = OPPORTUNITIES.map((o) => ({ opp: o, fit: computeFit(o, profile, ctx) }));

    const filtered = withFit.filter(({ opp }) => {
      if (status !== "all" && opp.status !== status) return false;
      if (discipline !== "all" && opp.category !== discipline) return false;
      if (virtualOnly && !opp.virtualFlag) return false;
      if (paidOnly && !opp.paidFlag) return false;
      if (lowCostOnly && !(opp.costBand === "free" || opp.costBand === "low")) return false;
      if (q) {
        const s = `${opp.title} ${opp.hostName} ${opp.summary}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      return true;
    });

    if (sort === "fit") filtered.sort((a, b) => b.fit.score - a.fit.score);
    if (sort === "selectivity") filtered.sort((a, b) => b.opp.selectivityEstimate - a.opp.selectivityEstimate);
    if (sort === "deadline") {
      filtered.sort((a, b) => {
        const da = a.opp.deadline ? new Date(a.opp.deadline).getTime() : Number.POSITIVE_INFINITY;
        const db = b.opp.deadline ? new Date(b.opp.deadline).getTime() : Number.POSITIVE_INFINITY;
        return da - db;
      });
    }
    return filtered;
  }, [status, discipline, virtualOnly, paidOnly, lowCostOnly, q, sort, profile, ctx]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="section-title">Opportunities</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">What's open right now</h1>
      <p className="mt-1 max-w-3xl text-sm text-ink-600">
        Verified against official program pages on April 17, 2026. Always confirm on the official
        source — deadlines and capacity can change.
      </p>

      {/* Sticky filter bar */}
      <div className="sticky top-[57px] z-20 -mx-4 mt-6 border-y border-ink-200/60 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:shadow-soft">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <label className="sr-only" htmlFor="oq">Search</label>
            <input id="oq" className="input" placeholder="Search title, host, summary" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as any)} aria-label="Status">
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All statuses" : s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <select className="select" value={discipline} onChange={(e) => setDiscipline(e.target.value as any)} aria-label="Discipline">
            {DISCIPLINES.map((d) => (
              <option key={d} value={d}>
                {d === "all" ? "All disciplines" : d}
              </option>
            ))}
          </select>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as any)} aria-label="Sort">
            <option value="fit">Sort by fit for me</option>
            <option value="deadline">Sort by earliest deadline</option>
            <option value="selectivity">Sort by selectivity</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-700">
          <label className="inline-flex items-center gap-2"><input type="checkbox" className="h-4 w-4" checked={virtualOnly} onChange={(e) => setVirtualOnly(e.target.checked)} /> Virtual only</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" className="h-4 w-4" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} /> Paid only</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" className="h-4 w-4" checked={lowCostOnly} onChange={(e) => setLowCostOnly(e.target.checked)} /> Free/low cost only</label>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map(({ opp, fit }) => (
          <div key={opp.id}>
            {hydrated && profile.onboarded && (
              <div className="mb-1 flex items-center justify-between px-1 text-xs">
                <span className="text-ink-500">
                  Fit for you: <span className="font-semibold text-ink-800">{fit.score}</span>
                </span>
                {fit.urgency === "urgent" && (
                  <span className="pill bg-amber-100 text-amber-800">
                    {fit.daysUntilDeadline}d left
                  </span>
                )}
              </div>
            )}
            <OpportunityCard opp={opp} />
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="mt-10 text-center text-sm text-ink-500">No opportunities match your filters.</div>
      )}
    </div>
  );
}
