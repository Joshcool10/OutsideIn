export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-200/60 bg-white/70">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span
              aria-hidden
              className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-brand-500 to-accent-500 text-[10px] text-white"
            >
              OI
            </span>
            OutsideIn
          </div>
          <p className="mt-2 max-w-xs text-xs text-ink-500">
            A strategy layer for the out-of-class part of your profile. Not a chancing tool.
            Not an application manager.
          </p>
        </div>
        <div className="text-xs text-ink-600">
          <div className="section-title mb-2">Disclaimers</div>
          <ul className="space-y-1.5">
            <li>This tool is advisory and does not predict admission outcomes.</li>
            <li>Deadlines and availability can change. Always verify on the official source.</li>
            <li>
              Context-adjusted scores are designed for fairness and are not official admissions metrics.
            </li>
            <li>
              College likability scores express compatibility between what a school publicly says it
              values and what your current activities signal. They are not admission chances.
            </li>
          </ul>
        </div>
        <div className="text-xs text-ink-600">
          <div className="section-title mb-2">Privacy</div>
          <ul className="space-y-1.5">
            <li>Income and first-generation fields are always optional.</li>
            <li>Profile data is stored locally in your browser by default.</li>
            <li>
              School-integrated workflows (FERPA-covered) live in a separate compliance tier
              with written agreements.
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-200/60 px-4 py-4 text-center text-xs text-ink-500 sm:px-6">
        &copy; {new Date().getFullYear()} OutsideIn. Built for students.
      </div>
    </footer>
  );
}
