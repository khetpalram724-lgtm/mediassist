"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileClock, LayoutDashboard, LogOut, MapPin, MessageSquarePlus, Plus } from "lucide-react";
import { Logo } from "./Logo";
import { PATIENT } from "@/lib/mock-data";
import { btnPrimary } from "@/lib/ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: ["/dashboard"] },
  { href: "/consultation", label: "Consult", icon: MessageSquarePlus, match: ["/consultation"] },
  { href: "/doctors", label: "Doctors", icon: MapPin, match: ["/doctors"] },
  { href: "/history", label: "History", icon: FileClock, match: ["/history", "/summary"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (m: string[]) => m.some((p) => path.startsWith(p));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Link href="/dashboard" className="px-2" aria-label="MediAssist AI home"><Logo /></Link>
        <Link href="/consultation" className={`${btnPrimary} mt-6`}>
          <Plus className="h-4 w-4" aria-hidden="true" /> New consultation
        </Link>
        <nav aria-label="Main" className="mt-6 flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon, match }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(match) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${
                active(match) ? "bg-mist text-pine-dark" : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {label === "Consult" ? "Consultations" : label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-line p-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-pine font-display font-semibold text-white">AM</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{PATIENT.name}</p>
              <p className="text-xs text-ink-faint">{PATIENT.age} · {PATIENT.location}</p>
            </div>
          </div>
          <Link href="/" className="mt-3 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-soft hover:bg-paper">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </Link>
        </div>
      </aside>

      <main className="px-4 pb-24 pt-4 lg:px-8 lg:py-6">{children}</main>

      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map(({ href, label, icon: Icon, match }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(match) ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${active(match) ? "text-pine" : "text-ink-faint"}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
