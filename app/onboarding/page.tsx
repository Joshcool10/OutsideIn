"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useAppStore } from "@/lib/store";
import {
  Discipline,
  Grade,
  IncomeBand,
  NarrativeTag,
  SchoolSetting,
  SchoolType,
} from "@/lib/types";

const INTERESTS: { value: Discipline; label: string }[] = [
  { value: "research", label: "Research & science" },
  { value: "math", label: "Math" },
  { value: "computing", label: "Computing" },
  { value: "engineering", label: "Engineering & robotics" },
  { value: "debate", label: "Debate & speech" },
  { value: "humanities", label: "Humanities & history" },
  { value: "writing", label: "Writing & journalism" },
  { value: "arts", label: "Visual & performing arts" },
  { value: "music", label: "Music" },
  { value: "business", label: "Business & entrepreneurship" },
  { value: "service", label: "Service" },
  { value: "civic", label: "Civic & policy" },
  { value: "athletics", label: "Athletics" },
  { value: "interdisciplinary", label: "Interdisciplinary" },
];

const NARRATIVES: { value: NarrativeTag; label: string }[] = [
  { value: "builder", label: "Builder" },
  { value: "storyteller", label: "Storyteller" },
  { value: "organizer", label: "Organizer" },
  { value: "researcher", label: "Researcher" },
  { value: "artist", label: "Artist" },
  { value: "entrepreneur", label: "Entrepreneur" },
  { value: "community", label: "Community" },
  { value: "analyst", label: "Analyst" },
  { value: "caregiver", label: "Caregiver" },
  { value: "worker", label: "Worker" },
  { value: "self_taught", label: "Self-taught" },
  { value: "athlete", label: "Athlete" },
];

const SCHOOL_TYPES: { value: SchoolType; label: string }[] = [
  { value: "public", label: "Public" },
  { value: "charter", label: "Charter" },
  { value: "magnet", label: "Magnet" },
  { value: "private", label: "Private" },
  { value: "parochial", label: "Parochial" },
  { value: "homeschool", label: "Homeschool" },
  { value: "online", label: "Online" },
  { value: "other", label: "Other" },
];

const SCHOOL_SETTINGS: { value: SchoolSetting; label: string }[] = [
  { value: "urban", label: "Urban" },
  { value: "suburban", label: "Suburban" },
  { value: "town", label: "Town" },
  { value: "rural", label: "Rural" },
];

const INCOME_BANDS: { value: IncomeBand; label: string }[] = [
  { value: "prefer_not_to_say", label: "Prefer not to say" },
  { value: "under_35k", label: "Under $35k" },
  { value: "35k_75k", label: "$35k – $75k" },
  { value: "75k_125k", label: "$75k – $125k" },
  { value: "125k_200k", label: "$125k – $200k" },
  { value: "over_200k", label: "Over $200k" },
];

function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "rounded-full border px-3 py-1.5 text-sm transition",
        active
          ? "border-brand-600 bg-brand-600 text-white"
          : "border-ink-200 bg-white text-ink-700 hover:border-ink-300"
      )}
    >
      {children}
    </button>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const setProfile = useAppStore((s) => s.setProfile);
  const profile = useAppStore((s) => s.profile);

  const [step, setStep] = useState(0);
  const total = 4;

  const [grade, setGrade] = useState<Grade | undefined>(profile.grade);
  const [graduationYear, setGraduationYear] = useState<number | undefined>(
    profile.graduationYear
  );
  const [zip, setZip] = useState(profile.zipCode ?? "");
  const [schoolType, setSchoolType] = useState<SchoolType | undefined>(profile.schoolType);
  const [schoolSetting, setSchoolSetting] = useState<SchoolSetting | undefined>(
    profile.schoolSetting
  );

  const [income, setIncome] = useState<IncomeBand | undefined>(profile.incomeBand);
  const [firstGen, setFirstGen] = useState<boolean>(!!profile.firstGen);
  const [workHours, setWorkHours] = useState<number>(profile.weeklyWorkHours ?? 0);
  const [careHours, setCareHours] = useState<number>(profile.weeklyCaregivingHours ?? 0);

  const [interests, setInterests] = useState<Discipline[]>(profile.intendedInterestTags ?? []);
  const [majors, setMajors] = useState<string>(profile.intendedMajorTags?.join(", ") ?? "");
  const [narratives, setNarratives] = useState<NarrativeTag[]>(profile.narrativeTags ?? []);

  const [prefersVirtual, setPrefersVirtual] = useState<boolean>(!!profile.prefersVirtual);
  const [prefersPaid, setPrefersPaid] = useState<boolean>(!!profile.prefersPaid);
  const [prefersLowCost, setPrefersLowCost] = useState<boolean>(!!profile.prefersLowCost);
  const [budgetSensitivity, setBudgetSensitivity] = useState<number>(profile.budgetSensitivity ?? 3);

  function toggleInterest(v: Discipline) {
    setInterests((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  }
  function toggleNarrative(v: NarrativeTag) {
    setNarratives((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  }

  function submit() {
    setProfile({
      grade,
      graduationYear,
      zipCode: zip || undefined,
      schoolType,
      schoolSetting,
      incomeBand: income,
      firstGen,
      weeklyWorkHours: workHours,
      weeklyCaregivingHours: careHours,
      intendedInterestTags: interests,
      intendedMajorTags: majors
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      narrativeTags: narratives,
      prefersVirtual,
      prefersPaid,
      prefersLowCost,
      budgetSensitivity: Math.max(1, Math.min(5, budgetSensitivity)) as 1 | 2 | 3 | 4 | 5,
      onboarded: true,
    });
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="section-title">Onboarding</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Tell us your context</h1>
      <p className="mt-1 max-w-xl text-sm text-ink-600">
        This is the input that makes your scores fair. Everything marked optional is truly optional —
        we never require income or first-gen status.
      </p>

      {/* Progress */}
      <div className="mt-6 flex items-center gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={clsx(
              "h-1.5 flex-1 rounded-full",
              i <= step ? "bg-brand-500" : "bg-ink-200"
            )}
            aria-hidden
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-500" aria-live="polite">
        Step {step + 1} of {total}
      </p>

      <div className="mt-6 card p-6">
        {step === 0 && (
          <section aria-label="Basics">
            <h2 className="text-lg font-semibold">Basics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="grade">
                  Current grade
                </label>
                <select
                  id="grade"
                  className="select"
                  value={grade ?? ""}
                  onChange={(e) =>
                    setGrade(e.target.value ? (Number(e.target.value) as Grade) : undefined)
                  }
                >
                  <option value="">Select…</option>
                  {[8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="gy">
                  Graduation year
                </label>
                <input
                  id="gy"
                  className="input"
                  type="number"
                  min={2026}
                  max={2032}
                  value={graduationYear ?? ""}
                  onChange={(e) =>
                    setGraduationYear(e.target.value ? Number(e.target.value) : undefined)
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="zip">
                  ZIP code (optional)
                </label>
                <input
                  id="zip"
                  className="input"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={zip}
                  onChange={(e) => setZip(e.target.value.slice(0, 5))}
                  placeholder="e.g., 98101"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="st">
                  School type (optional)
                </label>
                <select
                  id="st"
                  className="select"
                  value={schoolType ?? ""}
                  onChange={(e) => setSchoolType((e.target.value || undefined) as SchoolType)}
                >
                  <option value="">Select…</option>
                  {SCHOOL_TYPES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="ss">
                  School setting (optional)
                </label>
                <select
                  id="ss"
                  className="select"
                  value={schoolSetting ?? ""}
                  onChange={(e) => setSchoolSetting((e.target.value || undefined) as SchoolSetting)}
                >
                  <option value="">Select…</option>
                  {SCHOOL_SETTINGS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-label="Context">
            <h2 className="text-lg font-semibold">Context (all optional)</h2>
            <p className="mt-1 text-sm text-ink-600">
              These inputs unlock the context-adjusted layer. They are never required.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="income">
                  Household income band
                </label>
                <select
                  id="income"
                  className="select"
                  value={income ?? ""}
                  onChange={(e) => setIncome((e.target.value || undefined) as IncomeBand)}
                >
                  <option value="">Prefer not to say</option>
                  {INCOME_BANDS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  id="fg"
                  type="checkbox"
                  className="h-4 w-4 rounded border-ink-300"
                  checked={firstGen}
                  onChange={(e) => setFirstGen(e.target.checked)}
                />
                <label htmlFor="fg" className="text-sm">
                  First-generation college applicant
                </label>
              </div>
              <div>
                <label className="field-label" htmlFor="wh">
                  Weekly work hours
                </label>
                <input
                  id="wh"
                  type="number"
                  min={0}
                  max={80}
                  className="input"
                  value={workHours}
                  onChange={(e) => setWorkHours(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="ch">
                  Weekly caregiving / family hours
                </label>
                <input
                  id="ch"
                  type="number"
                  min={0}
                  max={80}
                  className="input"
                  value={careHours}
                  onChange={(e) => setCareHours(Number(e.target.value) || 0)}
                />
              </div>
            </div>
            <p className="mt-4 rounded-xl bg-brand-50 p-3 text-xs text-brand-800">
              Privacy: these fields stay on-device by default. We don't transmit income or first-gen
              data off your browser in this MVP. School-integrated workflows (FERPA) would live in a
              separate compliance tier with written agreements.
            </p>
          </section>
        )}

        {step === 2 && (
          <section aria-label="Interests and narrative">
            <h2 className="text-lg font-semibold">Interests & narrative</h2>
            <p className="mt-1 text-sm text-ink-600">
              Pick what genuinely fits. Narrative fit is weighted modestly — broad curiosity is not
              punished here.
            </p>

            <div className="mt-4">
              <div className="field-label">Intended interest areas</div>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <Chip
                    key={i.value}
                    active={interests.includes(i.value)}
                    onClick={() => toggleInterest(i.value)}
                  >
                    {i.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="field-label" htmlFor="majors">
                Intended majors (optional, comma-separated)
              </label>
              <input
                id="majors"
                className="input"
                value={majors}
                onChange={(e) => setMajors(e.target.value)}
                placeholder="e.g., cs, public policy, bio"
              />
            </div>

            <div className="mt-4">
              <div className="field-label">Narrative tags you relate to</div>
              <div className="flex flex-wrap gap-2">
                {NARRATIVES.map((n) => (
                  <Chip
                    key={n.value}
                    active={narratives.includes(n.value)}
                    onClick={() => toggleNarrative(n.value)}
                  >
                    {n.label}
                  </Chip>
                ))}
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section aria-label="Preferences">
            <h2 className="text-lg font-semibold">Opportunity preferences</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="card flex items-start gap-3 p-4">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={prefersVirtual}
                  onChange={(e) => setPrefersVirtual(e.target.checked)}
                />
                <div>
                  <div className="text-sm font-medium">Prefer virtual</div>
                  <div className="text-xs text-ink-500">
                    Surface remote-friendly programs.
                  </div>
                </div>
              </label>
              <label className="card flex items-start gap-3 p-4">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={prefersPaid}
                  onChange={(e) => setPrefersPaid(e.target.checked)}
                />
                <div>
                  <div className="text-sm font-medium">Prefer paid</div>
                  <div className="text-xs text-ink-500">
                    Prioritize programs that pay participants.
                  </div>
                </div>
              </label>
              <label className="card flex items-start gap-3 p-4">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={prefersLowCost}
                  onChange={(e) => setPrefersLowCost(e.target.checked)}
                />
                <div>
                  <div className="text-sm font-medium">Prefer low / no cost</div>
                  <div className="text-xs text-ink-500">
                    Emphasize free or aid-available options.
                  </div>
                </div>
              </label>
              <div className="card p-4">
                <label className="field-label" htmlFor="budget">
                  Budget sensitivity
                </label>
                <input
                  id="budget"
                  type="range"
                  min={1}
                  max={5}
                  value={budgetSensitivity}
                  onChange={(e) => setBudgetSensitivity(Number(e.target.value))}
                  className="w-full"
                  aria-valuetext={`${budgetSensitivity} of 5`}
                />
                <div className="flex justify-between text-xs text-ink-500">
                  <span>Not sensitive</span>
                  <span>Very sensitive</span>
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Back
          </button>
          {step < total - 1 ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setStep((s) => s + 1)}
            >
              Next
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={submit}>
              Finish & see dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
