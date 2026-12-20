import Link from "next/link";
import { ArrowRight, FileText, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { UrgencyRuler } from "@/components/Urgency";
import { btnGhost, btnPrimary } from "@/lib/ui";

const STEPS = [
  { icon: MessageCircle, title: "Describe how you feel", body: "Type or speak in your own words. No medical terms needed." },
  { icon: ShieldCheck, title: "Answer a few questions", body: "The assistant asks about duration, severity and history, and watches for warning signs." },
  { icon: FileText, title: "Read your summary", body: "See possible explanations, how urgent it looks, and what to do next." },
  { icon: MapPin, title: "Find care nearby", body: "Open clinics and hospitals on a map, with directions and phone numbers." },
];

const SAFETY = [
  ["Emergency signs are checked on every message", "If you mention trouble breathing or severe chest pain, the chat stops and points you to emergency care."],
  ["Your location stays out of the AI", "It is used only on the doctor map, and only with your permission."],
  ["Possibilities, never diagnoses", "Summaries list what may be going on and are clear about what they can’t know."],
  ["No personal prescriptions", "The assistant won’t tell you which medicine or dose to take."],
];

export default function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 text-[15px] font-medium text-ink-soft md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#safety" className="hover:text-ink">Safety</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-4 py-2.5 text-[15px] font-semibold hover:bg-mist">Sign in</Link>
          <Link href="/signup" className={`${btnPrimary} hidden sm:inline-flex`}>Get started</Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Know what your symptoms might mean, and what to do next.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Describe how you feel, answer a few follow-up questions, and get a clear summary. It ranges from rest at home to the nearest clinic, and it always tells you when to get urgent help.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className={btnPrimary}>Start a consultation <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/summary/MED-1022" className={btnGhost}>See a sample summary</Link>
          </div>
          <p className="mt-6 text-sm text-ink-faint">General health information only. Not a diagnosis, and not for emergencies.</p>
        </div>

        <div className="rounded-3xl border border-line bg-white p-5 sm:p-6" aria-label="Example consultation">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-pine text-sm font-semibold text-white">M</span>
              <div>
                <p className="text-sm font-semibold">MediAssist</p>
                <p className="flex items-center gap-1.5 text-xs text-ink-faint"><span className="h-1.5 w-1.5 rounded-full bg-pine-light" /> Online</p>
              </div>
            </div>
          </div>
          <div className="space-y-3 py-5 text-[15px]">
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-pine px-4 py-2.5 text-white">I’ve had a fever and a dry cough for two days. My temperature was 38 °C.</p>
            <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-mist px-4 py-2.5">Thanks. Are you having any difficulty breathing or chest pain?</p>
            <div className="flex flex-wrap gap-2 pl-1">
              {["No", "Mild chest tightness", "Yes, difficulty breathing"].map((c) => (
                <span key={c} className="rounded-full border border-pine/30 px-3 py-1.5 text-sm font-medium text-pine">{c}</span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-paper p-4">
            <p className="mb-3 text-sm font-semibold">Urgency so far: <span className="text-caution">See a doctor soon</span></p>
            <UrgencyRuler level="see-doctor" />
          </div>
        </div>
      </section>

      <section id="how" className="border-y border-line bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">From “something’s wrong” to a clear next step</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title}>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-pine"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="font-display text-sm font-semibold text-ink-faint">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="safety" className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Built to be careful, not clever</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">MediAssist AI is a triage and information assistant. It helps you decide what to do next. A clinician makes the medical decisions.</p>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {SAFETY.map(([t, d]) => (
            <div key={t} className="py-5">
              <dt className="font-display text-lg font-semibold">{t}</dt>
              <dd className="mt-1 text-ink-soft">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-pine-dark py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <h2 className="max-w-lg font-display text-3xl font-semibold tracking-tight">Feeling unwell? Start with a two-minute check-in.</h2>
          <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-pine-dark hover:bg-mist">Create your account <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-8 text-sm text-ink-faint">
        MediAssist AI provides general health information and is not a substitute for professional medical advice, diagnosis or treatment. In an emergency, call your local emergency number.
      </footer>
    </div>
  );
}
