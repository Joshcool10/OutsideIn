"use client";

import { CoachOutput } from "@/lib/coach";

export function AICoachPanel({ output }: { output: CoachOutput }) {
  return (
    <div id="coach" className="card p-6">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 text-xs font-bold text-white"
        >
          AI
        </span>
        <h2 className="text-lg font-semibold">Coach</h2>
      </div>
      <p className="mt-1 text-xs text-ink-500">
        Every recommendation is traceable back to the rubric dimensions it moves.
      </p>

      <div className="mt-4 rounded-xl bg-brand-50 p-4 text-sm text-brand-900">
        <div className="section-title text-brand-700">Summary</div>
        <ul className="mt-2 space-y-1.5">
          {output.summary.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <div className="section-title">Top strengths</div>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-700">
            {output.strengths.length === 0 && <li className="text-ink-500">Add activities to surface strengths.</li>}
            {output.strengths.map((s, i) => (
              <li key={i} className="flex gap-2"><span className="text-emerald-600">✓</span>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="section-title">Top gaps</div>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-700">
            {output.gaps.length === 0 && <li className="text-ink-500">No obvious gaps yet.</li>}
            {output.gaps.map((g, i) => (
              <li key={i} className="flex gap-2"><span className="text-amber-600">!</span>{g}</li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.1em] text-ink-500">
        Near-term moves (30 days)
      </h3>
      <div className="mt-3 space-y-3">
        {output.nearTerm.length === 0 && (
          <div className="card p-4 text-sm text-ink-600">
            Add a few activities and awards and the coach will suggest specific next steps.
          </div>
        )}
        {output.nearTerm.map((r, i) => (
          <RecCard key={i} r={r} />
        ))}
      </div>

      <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.1em] text-ink-500">
        Medium-term moves (90 days)
      </h3>
      <div className="mt-3 space-y-3">
        {output.mediumTerm.map((r, i) => (
          <RecCard key={i} r={r} />
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
        <div className="font-semibold">Guardrails</div>
        <ul className="mt-1 list-disc pl-4">
          {output.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function RecCard({ r }: { r: import("@/lib/coach").CoachRecommendation }) {
  const urgencyLabel: Record<string, string> = {
    this_week: "This week",
    this_month: "This month",
    this_quarter: "This quarter",
    this_year: "This year",
  };
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill bg-brand-50 text-brand-800">{urgencyLabel[r.urgency]}</span>
            <span className="pill bg-ink-100 text-ink-700 capitalize">{r.realism}</span>
            <span className="pill bg-ink-100 text-ink-700">Fit {r.fitScore}</span>
          </div>
          <h4 className="mt-2 text-sm font-semibold">{r.title}</h4>
        </div>
        <div className="text-right text-xs text-ink-500">
          <div>Time: {"●".repeat(r.timeIntensity)}{"○".repeat(5 - r.timeIntensity)}</div>
          <div>Cost: {"●".repeat(r.costIntensity)}{"○".repeat(5 - r.costIntensity)}</div>
        </div>
      </div>
      <p className="mt-2 text-sm text-ink-700">{r.reason}</p>
      <p className="mt-1 text-xs text-ink-600"><span className="font-medium">Expected payoff:</span> {r.expectedPayoff}</p>
      {r.traces.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {r.traces.map((t, i) => (
            <span key={i} className="pill bg-ink-100 text-[10px] text-ink-700">rubric: {t}</span>
          ))}
        </div>
      )}
      {r.links.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          {r.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-brand-700 underline-offset-2 hover:underline"
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer noopener"
            >
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
