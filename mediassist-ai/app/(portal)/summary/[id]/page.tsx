"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, Download, MapPin, ThumbsDown, ThumbsUp, TriangleAlert } from "lucide-react";
import { EmergencyCard } from "@/components/EmergencyCard";
import { UrgencyRuler } from "@/components/Urgency";
import { usePortal } from "@/lib/portal-context";
import { URGENCY_META } from "@/lib/urgency";
import { btnGhost, btnPrimary, fmtDate } from "@/lib/ui";
import type { Possibility } from "@/lib/types";

const LIKELIHOOD: Record<Possibility["likelihood"], string> = {
  Higher: "bg-mint text-pine-dark",
  Moderate: "bg-mist text-ink-soft",
  Lower: "bg-paper text-ink-faint border border-line",
};

export default function SummaryPage() {
  const { id } = useParams<{ id: string }>();
  const { ready, getById, feedback, setFeedback } = usePortal();
  const c = getById(id);

  if (!c) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        {ready ? (
          <>
            <h1 className="font-display text-2xl font-semibold">We can’t find consultation {id}</h1>
            <p className="mt-2 text-ink-soft">It may have been removed, or the link is incorrect. Your saved consultations are in your history.</p>
            <Link href="/history" className={`${btnPrimary} mt-6`}>Go to history</Link>
          </>
        ) : (
          <p className="text-ink-soft">Loading your summary…</p>
        )}
      </div>
    );
  }

  const a = c.assessment;
  const meta = URGENCY_META[a.urgency];
  const fb = feedback[c.id];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/history" className="inline-flex items-center gap-2 text-sm font-semibold text-pine hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> History
        </Link>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className={btnGhost}><Download className="h-4 w-4" aria-hidden="true" /> Download PDF</button>
          <Link href="/doctors" className={btnPrimary}><MapPin className="h-4 w-4" aria-hidden="true" /> Find a doctor</Link>
        </div>
      </div>

      <article className="print-card rounded-3xl border border-line bg-white p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">Medical consultation summary</h1>
            <p className="mt-1 text-sm text-ink-faint">Consultation {c.id} · {fmtDate(c.date)}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-sm font-semibold text-pine-dark"><Check className="h-4 w-4" aria-hidden="true" /> Completed</span>
        </header>

        <section className={`mt-6 rounded-2xl border p-5 ${meta.panel}`} aria-label="Urgency">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-2xl font-semibold">{meta.label}</p>
            <p className="text-sm font-medium">Timeframe: {a.seeDoctorWithin}</p>
          </div>
          <div className="mt-4 text-ink"><UrgencyRuler level={a.urgency} /></div>
        </section>

        {a.urgency === "emergency" && <div className="no-print mt-4"><EmergencyCard /></div>}

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="font-display text-xl font-semibold">Reported symptoms</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {c.symptoms.map((s) => <li key={s} className="rounded-full bg-mist px-3 py-1 text-sm font-medium text-pine-dark">{s}</li>)}
            </ul>
            <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
              {Object.entries(c.answers).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-faint">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold">Possible explanations</h2>
            {a.possibilities.length ? (
              <ul className="mt-3 space-y-3">
                {a.possibilities.map((p) => (
                  <li key={p.name}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold">{p.name}</span>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${LIKELIHOOD[p.likelihood]}`}>{p.likelihood}</span>
                    </div>
                    <p className="text-sm text-ink-soft">{p.note}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-soft">Not assessed. Emergency care comes first.</p>
            )}
            <p className="mt-3 text-xs text-ink-faint">These are possibilities, not confirmed diagnoses.</p>
          </section>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">AI assessment</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-ink-soft">{a.summary}</p>
        </section>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="font-display text-xl font-semibold">Recommended next steps</h2>
            <ul className="mt-3 space-y-2.5">
              {a.nextSteps.map((s) => (
                <li key={s} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-pine" aria-hidden="true" /><span>{s}</span></li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-signal/20 bg-signal-soft/60 p-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-signal"><TriangleAlert className="h-5 w-5" aria-hidden="true" /> Get emergency care if</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm marker:text-signal">
              {a.warningSigns.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </section>
        </div>

        <footer className="mt-8 border-t border-line pt-4 text-xs text-ink-faint">
          Generated by AI for information only. It is not a diagnosis or a prescription. A qualified clinician should make medical decisions.
        </footer>
      </article>

      <section className="no-print mt-6 grid gap-4 md:grid-cols-2" aria-label="Next actions">
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Find a nearby doctor</h2>
          <p className="mt-1 text-sm text-ink-soft">See clinics and hospitals near you, with directions and phone numbers.</p>
          <Link href="/doctors" className={`${btnPrimary} mt-4`}><MapPin className="h-4 w-4" aria-hidden="true" /> Open doctor map</Link>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Was this summary useful?</h2>
          {fb ? (
            <p className="mt-2 text-sm text-ink-soft">Thanks. Your feedback is saved with this consultation.</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-ink-soft">Your answer helps improve future summaries.</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setFeedback(c.id, "helpful")} className={btnGhost}><ThumbsUp className="h-4 w-4" aria-hidden="true" /> Helpful</button>
                <button onClick={() => setFeedback(c.id, "not-helpful")} className={btnGhost}><ThumbsDown className="h-4 w-4" aria-hidden="true" /> Not helpful</button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
