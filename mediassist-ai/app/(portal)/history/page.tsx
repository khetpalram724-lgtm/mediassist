"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Search, Upload } from "lucide-react";
import { UrgencyBadge } from "@/components/Urgency";
import { usePortal } from "@/lib/portal-context";
import { ALLERGIES, CONDITIONS, MEDICATIONS, REPORTS } from "@/lib/mock-data";
import { btnGhost, fmtDate, inputCls } from "@/lib/ui";

const TABS = ["Consultations", "Conditions", "Allergies", "Medicines", "Reports"] as const;
type Tab = (typeof TABS)[number];

function Row({ children }: { children: React.ReactNode }) {
  return <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5">{children}</li>;
}

export default function HistoryPage() {
  const { consultations } = usePortal();
  const [tab, setTab] = useState<Tab>("Consultations");
  const [q, setQ] = useState("");
  const [reports, setReports] = useState(REPORTS);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = consultations.filter((c) => `${c.title} ${c.id}`.toLowerCase().includes(q.toLowerCase()));

  function addReport(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    const size = f.size > 1e6 ? `${(f.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1e3))} KB`;
    setReports((r) => [{ name: f.name, date: new Date().toISOString().slice(0, 10), size }, ...r]);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Medical history</h1>
      <p className="mt-1 text-ink-soft">Everything saved to your account, in one place.</p>

      <div role="tablist" aria-label="History sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls="panel"
            onClick={() => setTab(t)}
            className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-[15px] font-medium ${tab === t ? "border-pine text-pine-dark" : "border-transparent text-ink-soft hover:text-ink"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-5">
        {tab === "Consultations" && (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by symptom or ID" aria-label="Search consultations" className={`${inputCls} pl-10`} />
            </div>
            {filtered.length ? (
              <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
                {filtered.map((c) => (
                  <li key={c.id}>
                    <Link href={`/summary/${c.id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-paper">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{c.title}</p>
                        <p className="mt-0.5 text-sm text-ink-faint">{c.id} · {fmtDate(c.date)}</p>
                        <p className="mt-1 line-clamp-1 text-sm text-ink-soft">{c.assessment.summary}</p>
                      </div>
                      <UrgencyBadge level={c.assessment.urgency} />
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
                <p className="font-semibold">{q ? "No consultations match your search" : "No consultations yet"}</p>
                <p className="mt-1 text-sm text-ink-soft">{q ? "Try a different symptom or ID." : "Start an AI consultation and it will be saved here."}</p>
              </div>
            )}
          </>
        )}

        {tab === "Conditions" && (
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {CONDITIONS.map((c) => (
              <Row key={c.name}><div><p className="font-semibold">{c.name}</p><p className="text-sm text-ink-faint">Since {c.since}</p></div><span className="rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-pine-dark">{c.status}</span></Row>
            ))}
          </ul>
        )}

        {tab === "Allergies" && (
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {ALLERGIES.map((a) => (
              <Row key={a.name}><div><p className="font-semibold">{a.name}</p><p className="text-sm text-ink-faint">Reaction: {a.reaction}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${a.severity === "Moderate" ? "bg-caution-soft text-caution" : "bg-mist text-ink-soft"}`}>{a.severity}</span></Row>
            ))}
          </ul>
        )}

        {tab === "Medicines" && (
          <>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
              {MEDICATIONS.map((m) => (
                <Row key={m.name}><div><p className="font-semibold">{m.name}</p><p className="text-sm text-ink-faint">{m.use}</p></div><span className="text-xs text-ink-faint">{m.source}</span></Row>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-faint">This list is for your records. Follow your doctor’s or pharmacist’s instructions for any medicine.</p>
          </>
        )}

        {tab === "Reports" && (
          <>
            <div className="mb-4 flex justify-end">
              <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => addReport(e.target.files)} />
              <button onClick={() => fileRef.current?.click()} className={btnGhost}><Upload className="h-4 w-4" aria-hidden="true" /> Upload report</button>
            </div>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
              {reports.map((r) => (
                <Row key={`${r.name}-${r.date}`}>
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-mist text-pine"><FileText className="h-5 w-5" aria-hidden="true" /></span>
                    <div><p className="font-semibold">{r.name}</p><p className="text-sm text-ink-faint">{fmtDate(r.date)} · {r.size}</p></div>
                  </div>
                </Row>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
