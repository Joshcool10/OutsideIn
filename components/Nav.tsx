"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/analyze", label: "Analyze" },
  { href: "/rankings", label: "Rankings" },
  { href: "/colleges", label: "Colleges" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/planner", label: "Planner" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/60 bg-white/85 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-soft"
          >
            OI
          </span>
          <span>OutsideIn</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "rounded-lg px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-700 hover:bg-ink-100"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link href="/onboarding" className="btn-secondary hidden sm:inline-flex">
            Start over
          </Link>
          <Link href="/analyze" className="btn-primary">
            Get my score
          </Link>
        </div>
      </nav>

      {/* Mobile nav */}
      <ul className="flex gap-1 overflow-x-auto border-t border-ink-200/60 bg-white/80 px-2 py-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "rounded-lg px-3 py-1.5 text-xs font-medium",
                  active ? "bg-brand-50 text-brand-700" : "text-ink-700"
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
