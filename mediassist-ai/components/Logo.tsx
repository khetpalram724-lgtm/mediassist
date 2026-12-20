export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`grid h-9 w-9 place-items-center rounded-[10px] ${light ? "bg-white text-pine" : "bg-pine text-white"}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
        </svg>
      </span>
      <span className={`font-display text-lg font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        MediAssist <span className="font-normal opacity-70">AI</span>
      </span>
    </span>
  );
}
