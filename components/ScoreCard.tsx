"use client";

import { useState } from "react";
import { ScoreBreakdown } from "@/lib/types";
import { TierPill } from "./Pill";

export function ScoreCard({
  title,
  subtitle,
  breakdown,
  compact,
}: {
  title: string;
  subtitle?: string;
  breakdown: ScoreBreakdown;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TierPill tier={breakdown.tier} />
            <h3 className="text-base font-semibold">{title}</h3>
          </div>
          {subtitle && <p className="mt-1 text-xs text-ink-500">{subtitle}</p>}
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-ink-500">Context-adjusted</div>
          <div className="text-3xl font-semibold leading-none tracking-tight">
            {breakdown.adjusted.toFixed(0)}
            <span className="ml-1 text-sm text-ink-400">/100</span>
          </div>
          <div className="mt-1 text-[11px] text-ink-500">
            Absolute {breakdown.absolute.toFixed(0)}
            {breakdown.contextUplift > 0 && (
              <span className="text-emerald-700"> · +{breakdown.contextUplift.toFixed(1)} context</span>
            )}
          </div>
        </div>
      </div>

      {!compact && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="btn-ghost text-xs"
          >
            {open ? "Hide" : "Why this score"}
          </button>
          {open && (
            <div className="mt-3 space-y-3 rounded-xl bg-ink-50 p-4 text-sm">
              <div>
                <div className="section-title">Explanation</div>
                <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                  {breakdown.explanation.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="section-title">Rubric contributions</div>
                <ul className="mt-2 space-y-1.5">
                  {Object.entries(breakdown.dimensions).map(([k, v]) => (
                    <li key={k} className="flex items-center justify-between gap-3 text-xs">
                      <span className="capitalize text-ink-700">{k}</span>
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-ink-200/80">
                          <div
                            className="h-1.5 rounded-full bg-brand-500"
                            style={{ width: `${Math.max(4, v.raw * 100)}%` }}
                          />
                        </div>
                        <span className="w-14 text-right text-ink-500">
                          {v.contribution.toFixed(1)} ({v.weight}w)
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="section-title">Suggestions</div>
                <ul className="mt-2 list-disc pl-5 text-sm text-ink-700">
                  {breakdown.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
