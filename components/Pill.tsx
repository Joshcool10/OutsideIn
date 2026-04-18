import clsx from "clsx";
import type { Tier } from "@/lib/types";

export const TIER_LABEL: Record<Tier, string> = {
  D: "Filler",
  C: "Local",
  B: "Solid",
  A: "Strong",
  S: "Elite",
  "S+": "National Elite",
  "S++": "World-Class",
};

export function tierClass(tier: Tier): string {
  if (tier === "S++") return "tier-Splusplus";
  if (tier === "S+") return "tier-Splus";
  return `tier-${tier}`;
}

export function TierPill({ tier, showLabel }: { tier: Tier; showLabel?: boolean }) {
  return (
    <span
      className={clsx("pill font-semibold", tierClass(tier))}
      aria-label={`Tier ${tier} ${TIER_LABEL[tier]}`}
      title={TIER_LABEL[tier]}
    >
      Tier {tier}
      {showLabel && <span className="ml-1 opacity-90">· {TIER_LABEL[tier]}</span>}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: "Open",
    closing_soon: "Closing soon",
    rolling: "Rolling",
    waitlist: "Waitlist",
    closed: "Closed",
    unknown: "Unknown",
  };
  return (
    <span
      className={clsx("pill", `status-${status}`)}
      aria-label={`Status: ${map[status] ?? status}`}
    >
      {map[status] ?? status}
    </span>
  );
}

export function CostPill({ cost }: { cost: string }) {
  const label: Record<string, string> = {
    free: "Free",
    low: "Low cost",
    moderate: "Moderate cost",
    high: "High cost",
    aid_available: "Aid available",
  };
  const cls: Record<string, string> = {
    free: "bg-emerald-50 text-emerald-800",
    low: "bg-emerald-50 text-emerald-800",
    moderate: "bg-amber-50 text-amber-800",
    high: "bg-rose-50 text-rose-800",
    aid_available: "bg-sky-50 text-sky-800",
  };
  return <span className={clsx("pill", cls[cost])}>{label[cost] ?? cost}</span>;
}
