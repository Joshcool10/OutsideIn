"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import type { PlannerStage } from "@/lib/types";

const STAGES: { value: PlannerStage; label: string; color: string }[] = [
  { value: "interested", label: "Interested", color: "bg-sky-50 text-sky-800" },
  { value: "applying", label: "Applying", color: "bg-violet-50 text-violet-800" },
  { value: "submitted", label: "Submitted", color: "bg-indigo-50 text-indigo-800" },
  { value: "waiting", label: "Waiting", color: "bg-amber-50 text-amber-800" },
  { value: "accepted", label: "Accepted", color: "bg-emerald-50 text-emerald-800" },
  { value: "rejected", label: "Rejected", color: "bg-rose-50 text-rose-800" },
  { value: "withdrawn", label: "Withdrawn", color: "bg-ink-100 text-ink-700" },
];

export default function PlannerPage() {
  const hydrated = useHydrated();
  const planner = useAppStore((s) => s.planner);
  const addEntry = useAppStore((s) => s.addPlannerEntry);
  const updateEntry = useAppStore((s) => s.updatePlannerEntry);
  const removeEntry = useAppStore((s) => s.removePlannerEntry);

  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");

  const grouped = useMemo(() => {
    const g: Record<PlannerStage, typeof planner> = {
      interested: [],
      applying: [],
      submitted: [],
      waiting: [],
      accepted: [],
      rejected: [],
      withdrawn: [],
    };
    planner.forEach((p) => g[p.stage].push(p));
    return g;
  }, [planner]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addEntry({ title, stage: "interested", deadline: deadline || undefined, notes });
    setTitle("");
    setDeadline("");
    setNotes("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="section-title">Planner</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Deadlines and application stages</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-600">
        Track opportunities through stages from Interested to Accepted. You can also add personal
        deadlines that aren't in the feed.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <form onSubmit={submit} className="card p-5">
          <h2 className="text-base font-semibold">Add personal deadline</h2>
          <p className="mt-1 text-xs text-ink-500">
            Use for essays, counselor check-ins, or programs not in our feed yet.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="field-label" htmlFor="pt">Title</label>
              <input id="pt" className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="field-label" htmlFor="pd">Deadline</label>
              <input id="pd" type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="pn">Notes</label>
              <textarea id="pn" className="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full">Add to planner</button>
          </div>
        </form>

        <div>
          {hydrated && planner.length === 0 ? (
            <div className="card p-6 text-sm text-ink-600">
              Planner is empty. Add an entry from any{" "}
              <Link href="/opportunities" className="text-brand-700">opportunity detail page</Link>{" "}
              or add a personal deadline on the left.
            </div>
          ) : (
            <div className="space-y-6">
              {STAGES.map((stage) => {
                const items = grouped[stage.value];
                if (items.length === 0) return null;
                return (
                  <section key={stage.value}>
                    <div className="flex items-center gap-2">
                      <span className={`pill ${stage.color}`}>{stage.label}</span>
                      <span className="text-xs text-ink-500">{items.length}</span>
                    </div>
                    <div className="mt-2 space-y-2">
                      {items.map((p) => (
                        <article key={p.id} className="card p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold">{p.title}</h3>
                              <p className="text-xs text-ink-500">
                                {p.deadline ? `Due ${new Date(p.deadline).toLocaleDateString()}` : "No deadline set"}
                                {" · "}
                                Added {new Date(p.createdAt).toLocaleDateString()}
                              </p>
                              {p.notes && <p className="mt-1 text-xs text-ink-700">{p.notes}</p>}
                              {p.opportunityId && (
                                <Link href={`/opportunities/${p.opportunityId}`} className="text-xs text-brand-700">
                                  View opportunity →
                                </Link>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              <select
                                aria-label={`Change stage of ${p.title}`}
                                className="select !py-1 !text-xs !w-auto"
                                value={p.stage}
                                onChange={(e) => updateEntry(p.id, { stage: e.target.value as PlannerStage })}
                              >
                                {STAGES.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
                              </select>
                              <button
                                type="button"
                                className="btn-ghost !py-1 !text-xs"
                                onClick={() => removeEntry(p.id)}
                                aria-label={`Remove ${p.title}`}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
