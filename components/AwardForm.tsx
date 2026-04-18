"use client";

import { useState } from "react";
import { AwardInput, Discipline } from "@/lib/types";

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

type NewAward = Omit<AwardInput, "id">;

const empty: NewAward = {
  title: "",
  category: "interdisciplinary",
  level: "school",
  placement: "participation",
  year: new Date().getFullYear(),
  selectivityEstimate: 3,
  rarity: 3,
  evidenceQuality: 3,
  link: "",
};

export function AwardForm({ onAdd }: { onAdd: (a: NewAward) => void }) {
  const [state, setState] = useState<NewAward>(empty);
  function update<K extends keyof NewAward>(k: K, v: NewAward[K]) {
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
      <h3 className="text-base font-semibold">Add an award / honor</h3>
      <p className="mt-1 text-xs text-ink-500">
        Up to 5 academic honors matter most on Common App. List what's real.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="wtitle">Title *</label>
          <input id="wtitle" className="input" value={state.title} onChange={(e) => update("title", e.target.value)} required />
        </div>
        <div>
          <label className="field-label" htmlFor="wcat">Category</label>
          <select id="wcat" className="select" value={state.category} onChange={(e) => update("category", e.target.value as Discipline)}>
            {DISCIPLINES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="wlevel">Level</label>
          <select id="wlevel" className="select" value={state.level} onChange={(e) => update("level", e.target.value as AwardInput["level"])}>
            {(["school","local","regional","state","national","international"] as const).map((l) =>
              <option key={l} value={l}>{l}</option>
            )}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="wplace">Placement</label>
          <select id="wplace" className="select" value={state.placement} onChange={(e) => update("placement", e.target.value as AwardInput["placement"])}>
            {(["participation","honorable_mention","finalist","third","second","first","grand"] as const).map((p) =>
              <option key={p} value={p}>{p.replace(/_/g, " ")}</option>
            )}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="wyear">Year</label>
          <input id="wyear" type="number" className="input" value={state.year} onChange={(e) => update("year", Number(e.target.value))} />
        </div>
        <div>
          <label className="field-label" htmlFor="wsel">Selectivity (1–5)</label>
          <input id="wsel" type="range" min={1} max={5} value={state.selectivityEstimate} onChange={(e) => update("selectivityEstimate", Number(e.target.value) as 1|2|3|4|5)} className="w-full" />
          <div className="text-xs text-ink-500">{state.selectivityEstimate}/5</div>
        </div>
        <div>
          <label className="field-label" htmlFor="wrar">Rarity (1–5)</label>
          <input id="wrar" type="range" min={1} max={5} value={state.rarity} onChange={(e) => update("rarity", Number(e.target.value) as 1|2|3|4|5)} className="w-full" />
          <div className="text-xs text-ink-500">{state.rarity}/5</div>
        </div>
        <div>
          <label className="field-label" htmlFor="wev">Evidence quality (1–5)</label>
          <input id="wev" type="range" min={1} max={5} value={state.evidenceQuality} onChange={(e) => update("evidenceQuality", Number(e.target.value) as 1|2|3|4|5)} className="w-full" />
          <div className="text-xs text-ink-500">{state.evidenceQuality}/5</div>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="wlink">Proof link (optional)</label>
          <input id="wlink" className="input" value={state.link ?? ""} onChange={(e) => update("link", e.target.value)} placeholder="https://" />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <button type="submit" className="btn-primary">Add award</button>
      </div>
    </form>
  );
}
