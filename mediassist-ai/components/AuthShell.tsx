import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "./Logo";

const POINTS = [
  "Describe symptoms in your own words",
  "Answer a few follow-up questions",
  "Get a summary you can download or show a doctor",
  "Find clinics near you when you need one",
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1fr_minmax(380px,44%)]">
      <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-12 lg:min-h-0">
        <Link href="/" aria-label="MediAssist AI home"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <aside className="hidden bg-pine-dark p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <p className="max-w-sm font-display text-3xl font-semibold leading-tight">A calm first step when you’re unsure what your symptoms mean.</p>
        <ul className="mt-8 max-w-sm space-y-3">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-white/85">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-sm border-t border-white/15 pt-4 text-sm text-white/65">MediAssist AI gives general health information. It isn’t a diagnosis and doesn’t replace a doctor.</p>
      </aside>
    </div>
  );
}
