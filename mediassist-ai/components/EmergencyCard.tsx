import { Phone, Siren } from "lucide-react";
import { EMERGENCY_NUMBER } from "@/lib/config";

export function EmergencyCard({ compact = false }: { compact?: boolean }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-signal/30 bg-signal-soft p-4 sm:flex-row sm:items-center">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-signal text-white">
        <Siren className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="font-display text-lg font-semibold text-signal">Get emergency care now</p>
        {!compact && (
          <p className="text-sm text-ink-soft">Call your local emergency number or go to the nearest emergency department. Don’t wait for a reply here.</p>
        )}
      </div>
      <a href={`tel:${EMERGENCY_NUMBER}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-signal px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-[#8f241c]">
        <Phone className="h-4 w-4" aria-hidden="true" /> Call {EMERGENCY_NUMBER}
      </a>
    </div>
  );
}
