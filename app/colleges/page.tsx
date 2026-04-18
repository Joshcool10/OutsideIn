"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { computeContext } from "@/lib/scoring";
import { rankColleges } from "@/lib/college";
import { CollegeCategory } from "@/data/colleges";
import { useHydrated } from "@/lib/hooks";
import { SIGNAL_LABELS } from "@/data/catalog";
import type { SignalDimension } from "@/lib/types";

const CATEGORY_LABEL: Record<CollegeCategory, string> = {
  ivy: "Ivy League",
  most_selective: "Most selective",
  highly_selective: "Highly selective",
  selective: "Selective",
  flagship_public: "Flagship public",
  technical: "Technical",
  lac: "Liberal arts",
  arts_conservatory: "Arts / conservatory",
};

const CATEGORY_OPTIONS: (CollegeCategory | "all")[] = [
  "all",
  "ivy",
  "most_selective",
  "highly_selective",
  "flagship_public",
  "technical",
  "lac",
  "arts_conservatory",
];

const BAND_COLORS: Record<string, string> = {
  strong: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white",
  good: "bg-gradient-to-r from-brand-500 to-accent-500 text-white",
  moderate: "bg-amber-100 text-amber-900",
  low: "bg-ink-100 text-ink-600",
};

const BAND_LABEL: Record<string, string> = {
  strong: "Strong fit",
  good: "Good fit",
  moderate: "Moderate fit",
  low: "Weak fit",
};

export default function CollegesPage() {
  const hydrated = useHydrated();
  const profile = useAppStore((s) => s.profile);
  const activities = useAppStore((s) => s.activities);
  const awards = useAppStore((s) => s.awards);

  const [category, setCategory] = useState<(CollegeCategory | "all")>("all");
  const [minScore, setMinScore] = useState(0);
  const [q, setQ] = useState("");
  const [showDetail, setShowDetail] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!profile) return null;
    const ctx = computeContext(profile);
    return rankColleges(profile, activities, awards, ctx);
  }, [profile, activities, awards]);

  if (!hydrated) return null;

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Colleges that match your profile</h1>
        <p className="mt-3 text-ink-600">
          Complete onboarding first — college likability depends on your narrative, intended majors, and
          context signals.
        </p>
        <Link href="/onboarding" className="btn-primary mt-5">
          Start onboarding
        </Link>
      </div>
    );
  }

  const user = result!.user;
  const fits = result!.fits;

  const visible = fits.filter((f) => {
    if (category !== "all" && f.college.category !== category) return false;
    if (f.score < minScore) return false;
    if (q) {
      const s = `${f.college.name} ${f.college.shortName ?? ""} ${f.college.location}`.toLowerCase();
      if (!s.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const topDims = user.topDimensions.filter((d) => d.value > 0.05).slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="section-title">Colleges</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        Which colleges weight what you do?
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-ink-600">
        This is a compatibility view, not an admissions predictor. We compare what your activities and
        awards signal (research, building, writing, service, etc.) to what each college's public guidance
        says they weight. Treat the score as a conversation starter.
      </p>

      {/* User signal profile summary */}
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold">What your profile signals</h2>
          {topDims.length === 0 ? (
            <p className="mt-2 text-sm text-ink-600">
              You haven't added activities or awards yet — the signal below will fill in as you do.{" "}
              <Link href="/analyze" className="text-brand-700">Start there.</Link>
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {topDims.map((d) => (
                <div key={d.dim}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{SIGNAL_LABELS[d.dim as SignalDimension]}</span>
                    <span className="text-ink-500">{Math.round(d.value * 100)}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-ink-100">
                    <div className="h-1.5 rounded-full bg-gradient-to-r from-brand-500 to-accent-500" style={{ width: `${Math.round(d.value * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div>
              <dt className="text-ink-500">Profile coherence</dt>
              <dd className="text-sm font-semibold">{Math.round(user.coherence * 100)}/100</dd>
            </div>
            <div>
              <dt className="text-ink-500">Peak prestige signal</dt>
              <dd className="text-sm font-semibold">{Math.round(user.peakPrestige * 100)}/100</dd>
            </div>
            <div>
              <dt className="text-ink-500">Top thread</dt>
              <dd className="text-sm font-semibold">
                {topDims[0] ? SIGNAL_LABELS[topDims[0].dim as SignalDimension] : "—"}
              </dd>
            </div>
          </dl>
        </div>
        <div className="card p-5">
          <h2 className="text-base font-semibold">How to read likability</h2>
          <ul className="mt-2 space-y-2 text-xs text-ink-700">
            <li><span className={`pill ${BAND_COLORS.strong}`}>Strong fit</span> 72+ — your signal closely matches what they weight.</li>
            <li><span className={`pill ${BAND_COLORS.good}`}>Good fit</span> 60–72 — aligned on several dimensions.</li>
            <li><span className={`pill ${BAND_COLORS.moderate}`}>Moderate fit</span> 45–60 — some overlap; gaps to close.</li>
            <li><span className={`pill ${BAND_COLORS.low}`}>Weak fit</span> &lt; 45 — consider whether the school's priorities match yours.</li>
            <li className="text-[11px] text-ink-500 pt-1">A low score is not a rejection. It means the match isn't obvious from what we can see.</li>
          </ul>
        </div>
      </section>

      {/* Filters */}
      <div className="sticky top-[57px] z-20 -mx-4 mt-8 border-y border-ink-200/60 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:shadow-soft">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <input className="input md:col-span-2" placeholder="Search colleges" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value as any)}>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "All categories" : CATEGORY_LABEL[c as CollegeCategory]}
              </option>
            ))}
          </select>
          <div className="flex flex-col">
            <label className="text-[10px] uppercase tracking-wider text-ink-500" htmlFor="minscore">
              Min likability ({minScore})
            </label>
            <input id="minscore" type="range" min={0} max={90} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="mt-6 text-xs text-ink-500">Showing {visible.length} of {fits.length} colleges</div>

      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((f) => {
          const open = showDetail === f.college.id;
          return (
            <article key={f.college.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold leading-tight">{f.college.name}</h3>
                  <p className="text-xs text-ink-500">{f.college.location} · {CATEGORY_LABEL[f.college.category]}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-semibold">{Math.round(f.score)}</div>
                  <div className="text-[10px] uppercase tracking-wider text-ink-500">Likability</div>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <span className={`pill ${BAND_COLORS[f.band]}`}>{BAND_LABEL[f.band]}</span>
                <span className="pill bg-ink-100 text-ink-600">Admit rate {(f.college.admitRate * 100).toFixed(1)}%</span>
                {f.majorMatch >= 0.5 && (
                  <span className="pill bg-emerald-100 text-emerald-800">Strong major fit</span>
                )}
              </div>

              <p className="mt-3 text-sm text-ink-700">{f.college.blurb}</p>

              <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <div className="text-ink-500">Alignment</div>
                  <div className="font-semibold">{Math.round(f.alignmentScore)}/100</div>
                </div>
                <div>
                  <div className="text-ink-500">Narrative</div>
                  <div className="font-semibold">{f.narrativeMatchLabel?.split(" ")[0]}</div>
                </div>
                <div>
                  <div className="text-ink-500">Context-friendly</div>
                  <div className="font-semibold">{Math.round(f.college.contextFriendliness * 100)}%</div>
                </div>
              </div>

              {f.reasons.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-[10px] uppercase tracking-wider text-ink-500">Why they'd like you</h4>
                  <ul className="mt-1 space-y-1 text-xs text-ink-700">
                    {f.reasons.map((r, i) => (
                      <li key={i} className="flex gap-2"><span aria-hidden>✓</span><span>{r}</span></li>
                    ))}
                  </ul>
                </div>
              )}

              {f.gaps.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-[10px] uppercase tracking-wider text-ink-500">Gaps to close</h4>
                  <ul className="mt-1 space-y-1 text-xs text-ink-700">
                    {f.gaps.map((r, i) => (
                      <li key={i} className="flex gap-2"><span aria-hidden>·</span><span>{r}</span></li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                className="btn-ghost mt-3 w-full text-xs"
                onClick={() => setShowDetail(open ? null : f.college.id)}
                aria-expanded={open}
              >
                {open ? "Hide dimension breakdown" : "See dimension breakdown"}
              </button>

              {open && (
                <div className="mt-3 space-y-1.5">
                  {f.dimensionFits.slice(0, 10).map((df) => (
                    <div key={df.dim}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span>{SIGNAL_LABELS[df.dim as SignalDimension]}</span>
                        <span className="text-ink-500">
                          you {Math.round(df.userValue * 100)} · school weight {df.collegeWeight.toFixed(2)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-ink-100">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-brand-500 to-accent-500"
                          style={{ width: `${Math.min(100, Math.round(df.product * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {f.college.officialUrl && (
                    <a
                      href={f.college.officialUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-3 inline-block text-xs text-brand-700"
                    >
                      Official admissions site ↗
                    </a>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="mt-10 text-[11px] text-ink-500">
        College weightings are advisory, derived from publicly available admissions guidance, Common Data
        Sets, and observable patterns. They are not endorsements and are not admissions predictions. Every
        college reads holistically; your essays and recommendations often matter more than this score.
      </p>
    </div>
  );
}
