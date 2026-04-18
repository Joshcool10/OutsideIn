"use client";

import { useMemo, useState } from "react";
import { CATALOG, SIGNAL_LABELS } from "@/data/catalog";
import { TIER_LABEL, TierPill } from "@/components/Pill";
import type { Discipline, Tier } from "@/lib/types";

const TIERS: ("all" | Tier)[] = ["all", "S++", "S+", "S", "A", "B", "C", "D"];
const CATEGORIES: ("all" | Discipline)[] = [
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
const TYPES: ("all" | "activity" | "award" | "both")[] = ["all", "activity", "award", "both"];

export default function RankingsPage() {
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<(typeof TIERS)[number]>("all");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [type, setType] = useState<(typeof TYPES)[number]>("all");
  const [minRank, setMinRank] = useState(1);
  const [maxCost, setMaxCost] = useState(5);

  const filtered = useMemo(() => {
    return CATALOG.filter((c) => {
      if (tier !== "all" && c.absoluteTier !== tier) return false;
      if (category !== "all" && c.category !== category) return false;
      if (type !== "all" && c.type !== type) return false;
      if (c.costBarrierScore > maxCost) return false;
      if (c.rankLevel < minRank) return false;
      if (q) {
        const s = `${c.title} ${c.hostOrganization} ${c.summary}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => b.rankLevel - a.rankLevel);
  }, [q, tier, category, type, maxCost, minRank]);

  const grouped = useMemo(() => {
    const g = new Map<Tier, typeof filtered>();
    (["S++", "S+", "S", "A", "B", "C", "D"] as Tier[]).forEach((t) => g.set(t, []));
    filtered.forEach((c) => g.get(c.absoluteTier)?.push(c));
    return g;
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="section-title">Rankings catalog</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        {CATALOG.length}+ extracurricular pathways, tiered D → S++
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-ink-600">
        Tiers describe how the outside market generally perceives each pathway — not how impressive any
        particular student's version is. A low-cost, accessible path at Tier B often beats a Tier S path
        you can't realistically reach.
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {(["S++", "S+", "S", "A", "B", "C", "D"] as Tier[]).map((t) => (
          <span key={t} className="inline-flex items-center gap-1">
            <TierPill tier={t} /> {TIER_LABEL[t]}
          </span>
        ))}
      </div>

      <div className="sticky top-[57px] z-20 -mx-4 mt-6 border-y border-ink-200/60 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:shadow-soft">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-6">
          <div className="md:col-span-2">
            <label className="sr-only" htmlFor="rq">Search</label>
            <input id="rq" className="input" placeholder="Search title, host, or summary" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="select" value={tier} onChange={(e) => setTier(e.target.value as any)} aria-label="Tier">
            {TIERS.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All tiers" : `Tier ${t}`}
              </option>
            ))}
          </select>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value as any)} aria-label="Category">
            {CATEGORIES.map((c) => (<option key={c} value={c}>{c === "all" ? "All categories" : c}</option>))}
          </select>
          <select className="select" value={type} onChange={(e) => setType(e.target.value as any)} aria-label="Type">
            {TYPES.map((t) => (<option key={t} value={t}>{t === "all" ? "Activity or award" : t}</option>))}
          </select>
          <div className="flex flex-col">
            <label className="text-[10px] uppercase tracking-wider text-ink-500" htmlFor="minrank">
              Min rank level ({minRank}/10)
            </label>
            <input id="minrank" type="range" min={1} max={10} value={minRank} onChange={(e) => setMinRank(Number(e.target.value))} />
          </div>
          <div className="flex flex-col md:col-span-6">
            <label className="text-[10px] uppercase tracking-wider text-ink-500" htmlFor="cost">
              Max cost barrier ({maxCost}/5)
            </label>
            <input id="cost" type="range" min={1} max={5} value={maxCost} onChange={(e) => setMaxCost(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="mt-6 text-xs text-ink-500">
        Showing {filtered.length} of {CATALOG.length} pathways.
      </div>

      {(["S++", "S+", "S", "A", "B", "C", "D"] as Tier[]).map((t) => {
        const items = grouped.get(t) ?? [];
        if (items.length === 0) return null;
        return (
          <section key={t} className="mt-6">
            <div className="flex items-center gap-2">
              <TierPill tier={t} showLabel />
              <span className="text-xs text-ink-500">{items.length}</span>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => (
                <article key={c.id} id={c.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <TierPill tier={c.absoluteTier} />
                    <span className="pill bg-ink-100 text-ink-700 capitalize">{c.type}</span>
                    <span className="pill bg-ink-50 text-ink-600">Rank {c.rankLevel}/10</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold leading-snug">{c.title}</h3>
                  <p className="text-xs text-ink-500">{c.hostOrganization}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-700">{c.summary}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                    <div><dt className="text-ink-500">Selectivity</dt><dd className="font-semibold">{c.selectivityScore}/5</dd></div>
                    <div><dt className="text-ink-500">Cost</dt><dd className="font-semibold">{c.costBarrierScore}/5</dd></div>
                    <div><dt className="text-ink-500">Accessibility</dt><dd className="font-semibold">{c.accessibilityScore}/5</dd></div>
                  </dl>
                  {c.signalDimensions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {c.signalDimensions.slice(0, 4).map((s) => (
                        <span key={s} className="pill bg-brand-50 text-brand-800">{SIGNAL_LABELS[s]}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between text-xs">
                    {c.officialUrl ? (
                      <a href={c.officialUrl} target="_blank" rel="noreferrer noopener" className="text-brand-700">Official source ↗</a>
                    ) : (
                      <span className="text-ink-500">No single official site</span>
                    )}
                    <span className="text-ink-500 capitalize">{c.category}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="mt-10 text-center text-sm text-ink-500">No pathways match your filters.</div>
      )}
    </div>
  );
}
