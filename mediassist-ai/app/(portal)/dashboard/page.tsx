"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, Bell, ChevronRight, MessageSquarePlus, Pill, ShieldAlert } from "lucide-react";
import { UrgencyBadge } from "@/components/Urgency";
import { usePortal } from "@/lib/portal-context";
import { ALERTS, ALLERGIES, CONDITIONS, MEDICATIONS, PATIENT } from "@/lib/mock-data";
import { fmtDate } from "@/lib/ui";

export default function Dashboard() {
  const { consultations } = usePortal();
  const recent = consultations.slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Good to see you, {PATIENT.first}</h1>
      <p className="mt-1 text-ink-soft">Here’s where your health record stands today.</p>

      <Link
        href="/consultation"
        className="group mt-6 flex flex-col gap-4 rounded-3xl bg-pine p-6 text-white transition-colors hover:bg-pine-dark sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div>
          <h2 className="font-display text-2xl font-semibold">Not feeling well?</h2>
          <p className="mt-1 max-w-md text-white/80">Tell the assistant what’s going on. It takes about two minutes and ends with a summary you can save.</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-white px-5 py-3 font-semibold text-pine-dark sm:self-auto">
          <MessageSquarePlus className="h-5 w-5" aria-hidden="true" /> Start AI consultation
        </span>
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="recent">
          <div className="flex items-baseline justify-between">
            <h2 id="recent" className="font-display text-xl font-semibold">Recent consultations</h2>
            <Link href="/history" className="text-sm font-semibold text-pine hover:underline">View all</Link>
          </div>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
            {recent.map((c) => (
              <li key={c.id}>
                <Link href={`/summary/${c.id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-paper">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.title}</p>
                    <p className="mt-0.5 text-sm text-ink-faint">{c.id} · {fmtDate(c.date)}</p>
                  </div>
                  <UrgencyBadge level={c.assessment.urgency} />
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-8">
          <section aria-labelledby="alerts">
            <h2 id="alerts" className="flex items-center gap-2 font-display text-xl font-semibold"><Bell className="h-5 w-5 text-ink-faint" aria-hidden="true" /> Health alerts</h2>
            <ul className="mt-3 space-y-2">
              {ALERTS.map((a) => (
                <li key={a.id} className={`flex gap-3 rounded-2xl border p-3.5 ${a.tone === "caution" ? "border-caution/20 bg-caution-soft/60" : "border-line bg-white"}`}>
                  <AlertCircle className={`mt-0.5 h-5 w-5 shrink-0 ${a.tone === "caution" ? "text-caution" : "text-pine"}`} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">{a.title}</p>
                    <p className="text-sm text-ink-soft">{a.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="profile">
            <div className="flex items-baseline justify-between">
              <h2 id="profile" className="font-display text-xl font-semibold">On your record</h2>
              <Link href="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-pine hover:underline">Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
            </div>
            <dl className="mt-3 space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
              <div className="flex gap-3"><dt className="flex w-28 shrink-0 items-center gap-2 text-ink-faint"><ShieldAlert className="h-4 w-4" aria-hidden="true" />Allergies</dt><dd className="font-medium">{ALLERGIES.map((a) => a.name).join(", ")}</dd></div>
              <div className="flex gap-3"><dt className="flex w-28 shrink-0 items-center gap-2 text-ink-faint"><AlertCircle className="h-4 w-4" aria-hidden="true" />Conditions</dt><dd className="font-medium">{CONDITIONS.map((c) => c.name).join(", ")}</dd></div>
              <div className="flex gap-3"><dt className="flex w-28 shrink-0 items-center gap-2 text-ink-faint"><Pill className="h-4 w-4" aria-hidden="true" />Medicines</dt><dd className="font-medium">{MEDICATIONS.map((m) => m.name).join(", ")}</dd></div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
