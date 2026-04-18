"use client";

import { useState } from "react";
import { ActivityInput, Discipline, Grade } from "@/lib/types";

const DISCIPLINES: { value: Discipline; label: string }[] = [
  { value: "research", label: "Research & science" },
  { value: "math", label: "Math" },
  { value: "computing", label: "Computing" },
  { value: "engineering", label: "Engineering & robotics" },
  { value: "debate", label: "Debate & speech" },
  { value: "humanities", label: "Humanities" },
  { value: "writing", label: "Writing & journalism" },
  { value: "arts", label: "Arts" },
  { value: "music", label: "Music" },
  { value: "business", label: "Business" },
  { value: "service", label: "Service" },
  { value: "civic", label: "Civic" },
  { value: "athletics", label: "Athletics" },
  { value: "interdisciplinary", label: "Interdisciplinary" },
];

const LEVELS: ActivityInput["level"][] = [
  "school",
  "local",
  "regional",
  "state",
  "national",
  "international",
];

type NewActivity = Omit<ActivityInput, "id">;

const empty: NewActivity = {
  title: "",
  category: "interdisciplinary",
  orgName: "",
  isSelfDirected: false,
  isPaid: false,
  isFamilyResponsibility: false,
  isFounder: false,
  isSelective: false,
  startGrade: 9,
  endGrade: 12,
  hoursPerWeek: 3,
  weeksPerYear: 30,
  role: "",
  description: "",
  outcomes: "",
  links: "",
  evidenceQuality: 3,
  level: "school",
};

export function ActivityForm({
  onAdd,
}: {
  onAdd: (a: NewActivity) => void;
}) {
  const [state, setState] = useState<NewActivity>(empty);

  function update<K extends keyof NewActivity>(k: K, v: NewActivity[K]) {
    setState((prev) => ({ ...prev, [k]: v }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!state.title.trim()) return;
    onAdd(state);
    setState(empty);
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <h3 className="text-base font-semibold">Add an activity</h3>
      <p className="mt-1 text-xs text-ink-500">
        Jobs, caregiving, and self-directed projects count. Fill what you can — score updates live after adding.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="atitle">Title *</label>
          <input id="atitle" className="input" value={state.title} onChange={(e) => update("title", e.target.value)} required />
        </div>
        <div>
          <label className="field-label" htmlFor="acat">Category</label>
          <select id="acat" className="select" value={state.category} onChange={(e) => update("category", e.target.value as Discipline)}>
            {DISCIPLINES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="aorg">Organization (or self-directed)</label>
          <input id="aorg" className="input" value={state.orgName ?? ""} onChange={(e) => update("orgName", e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="arole">Role</label>
          <input id="arole" className="input" value={state.role} onChange={(e) => update("role", e.target.value)} placeholder="founder, lead, member, caregiver…" />
        </div>
        <div>
          <label className="field-label" htmlFor="alevel">Scope / level</label>
          <select id="alevel" className="select" value={state.level} onChange={(e) => update("level", e.target.value as ActivityInput["level"])}>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="ahrs">Hours / week</label>
          <input id="ahrs" type="number" min={0} max={60} className="input" value={state.hoursPerWeek} onChange={(e) => update("hoursPerWeek", Number(e.target.value))} />
        </div>
        <div>
          <label className="field-label" htmlFor="awks">Weeks / year</label>
          <input id="awks" type="number" min={0} max={52} className="input" value={state.weeksPerYear} onChange={(e) => update("weeksPerYear", Number(e.target.value))} />
        </div>
        <div>
          <label className="field-label" htmlFor="asg">Start grade</label>
          <select id="asg" className="select" value={state.startGrade} onChange={(e) => update("startGrade", Number(e.target.value) as Grade)}>
            {[8,9,10,11,12].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="aeg">End grade</label>
          <select id="aeg" className="select" value={state.endGrade} onChange={(e) => update("endGrade", Number(e.target.value) as Grade)}>
            {[8,9,10,11,12].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="adesc">Description</label>
          <textarea id="adesc" className="textarea" rows={3} value={state.description} onChange={(e) => update("description", e.target.value)} placeholder="What did you do and how?" />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="aout">Outcomes (use numbers when you can)</label>
          <textarea id="aout" className="textarea" rows={2} value={state.outcomes} onChange={(e) => update("outcomes", e.target.value)} placeholder="Students served, funds raised, users reached, placements won…" />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="alinks">Evidence link (portfolio, GitHub, article, photo…)</label>
          <input id="alinks" className="input" value={state.links ?? ""} onChange={(e) => update("links", e.target.value)} placeholder="https://" />
        </div>
        <div>
          <label className="field-label" htmlFor="aev">Evidence quality (1–5)</label>
          <input id="aev" type="range" min={1} max={5} value={state.evidenceQuality} onChange={(e) => update("evidenceQuality", Number(e.target.value) as 1|2|3|4|5)} className="w-full" />
          <div className="text-xs text-ink-500">{state.evidenceQuality}/5</div>
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="field-label">Markers</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ["isSelfDirected", "Self-directed"],
              ["isFounder", "I founded this"],
              ["isSelective", "Selective admission"],
              ["isPaid", "Paid work"],
              ["isFamilyResponsibility", "Family responsibility / caregiving"],
            ].map(([k, label]) => (
              <label key={k as string} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={(state as any)[k as string]}
                  onChange={(e) => update(k as keyof NewActivity, e.target.checked as any)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-5 flex justify-end">
        <button type="submit" className="btn-primary">Add activity</button>
      </div>
    </form>
  );
}
