import { Check, Circle, Lock } from "lucide-react";
import { QUESTION_LABELS, progress, type EngineState, type QuestionKey } from "@/lib/assistant";
import type { Urgency } from "@/lib/types";
import { URGENCY_META } from "@/lib/urgency";
import { UrgencyRuler } from "./Urgency";

const KEYS: QuestionKey[] = ["duration", "severity", "temperature", "breathing", "medication", "conditions"];

export function TriagePanel({ engine, urgency }: { engine: EngineState; urgency: Urgency | null }) {
  const { answered, total } = progress(engine);
  const pct = engine.done ? 100 : total ? Math.round((answered / total) * 100) : 0;
  const shown = KEYS.filter((k) => k !== "temperature" || engine.symptoms.includes("Fever") || engine.answers.temperature);

  return (
    <aside aria-label="Live triage" className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-5">
      <div>
        <h2 className="font-display text-lg font-semibold">Urgency so far</h2>
        <p className="mt-1 text-sm text-ink-soft" aria-live="polite">
          {urgency ? URGENCY_META[urgency].label : "Tell me your symptoms to begin."}
        </p>
        <div className="mt-4"><UrgencyRuler level={urgency} /></div>
        <p className="mt-3 text-xs text-ink-faint">This updates as you answer. The final result is in your summary.</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Symptoms noted</h3>
        {engine.symptoms.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {engine.symptoms.map((s) => <li key={s} className="rounded-full bg-mist px-3 py-1 text-sm font-medium text-pine-dark">{s}</li>)}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-faint">None yet.</p>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Details collected</h3>
          <span className="text-xs text-ink-faint">{engine.done ? "Complete" : `${answered} of ${total || 5}`}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Consultation progress">
          <div className="h-full rounded-full bg-pine transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <ul className="mt-3 space-y-2">
          {shown.map((k) => {
            const v = engine.answers[k];
            return (
              <li key={k} className="flex items-start gap-2.5 text-sm">
                {v ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-line" aria-hidden="true" />}
                <span className="min-w-0">
                  <span className={v ? "text-ink-faint" : "text-ink-soft"}>{QUESTION_LABELS[k]}</span>
                  {v && <span className="block truncate font-medium">{v}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-auto flex gap-2 rounded-xl bg-paper p-3 text-xs leading-relaxed text-ink-soft">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Your location is never sent to the AI. It’s only used on the doctor map.
      </p>
    </aside>
  );
}
