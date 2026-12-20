import type { Urgency } from "@/lib/types";
import { URGENCY_META, URGENCY_ORDER } from "@/lib/urgency";

export function UrgencyBadge({ level }: { level: Urgency }) {
  const m = URGENCY_META[level];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${m.chip}`}>{m.label}</span>;
}

/** Four-stop ruler. Segments fill up to the current level, each in its own colour. */
export function UrgencyRuler({ level }: { level: Urgency | null }) {
  const idx = level ? URGENCY_ORDER.indexOf(level) : -1;
  return (
    <div role="img" aria-label={level ? `Urgency level: ${URGENCY_META[level].label}` : "Urgency level not yet known"}>
      <div className="grid grid-cols-4 gap-1.5">
        {URGENCY_ORDER.map((u, i) => (
          <div key={u} className={`h-2.5 rounded-full transition-colors duration-500 ${i <= idx ? URGENCY_META[u].bar : "bg-line"}`} />
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5 text-xs leading-tight text-ink-faint">
        {URGENCY_ORDER.map((u, i) => (
          <span key={u} className={i === idx ? "font-semibold text-ink" : ""}>{URGENCY_META[u].short}</span>
        ))}
      </div>
    </div>
  );
}
