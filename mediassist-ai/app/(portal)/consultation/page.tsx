"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mic, Paperclip, RotateCcw, SendHorizontal } from "lucide-react";
import { EmergencyCard } from "@/components/EmergencyCard";
import { TriagePanel } from "@/components/TriagePanel";
import { UrgencyBadge } from "@/components/Urgency";
import { getAssistantReply } from "@/lib/api";
import { STARTER_CHIPS, buildAssessment, consultationFromState, initialState, type EngineState } from "@/lib/assistant";
import { usePortal } from "@/lib/portal-context";
import type { ChatMessage } from "@/lib/types";
import { inputCls } from "@/lib/ui";

const GREETING: ChatMessage = {
  id: "m0",
  role: "assistant",
  text: "Hello, I’m MediAssist. I can help you make sense of your symptoms and suggest a next step. I can’t diagnose you or replace a doctor. What’s bothering you today?",
  chips: STARTER_CHIPS,
};

interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

export default function ConsultationPage() {
  const { addConsultation, nextId } = usePortal();
  const [engine, setEngine] = useState<EngineState>(initialState);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const counter = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rec = useRef<Recognition | null>(null);

  const uid = () => `m${++counter.current}`;
  const urgency = useMemo(() => (engine.symptoms.length ? buildAssessment(engine).urgency : null), [engine]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages, busy]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || busy || engine.done) return;
    setMessages((m) => [...m, { id: uid(), role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const result = await getAssistantReply(engine, text);
      setEngine(result.state);
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: result.reply, chips: result.chips }]);
      if (result.assessment) {
        const c = consultationFromState(nextId(), new Date().toISOString().slice(0, 10), result.state);
        addConsultation(c);
        setSavedId(c.id);
      }
    } catch {
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: "Something went wrong on my side, and your message wasn’t processed. Please send it again." }]);
    } finally {
      setBusy(false);
    }
  }

  function toggleVoice() {
    if (listening) { rec.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: "Voice input isn’t supported in this browser. You can type your message instead." }]);
      return;
    }
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = false;
    r.onresult = (e) => setInput((prev) => `${prev} ${e.results[0][0].transcript}`.trim());
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  }

  function onFile(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setMessages((m) => [
      ...m,
      { id: uid(), role: "user", text: `Attached report: ${f.name}` },
      { id: uid(), role: "assistant", text: "Thanks. I’ve added it to your reports. Please keep describing how you feel." },
    ]);
    if (fileRef.current) fileRef.current.value = "";
  }

  function restart() {
    setEngine(initialState);
    setMessages([GREETING]);
    setSavedId(null);
    setInput("");
  }

  const last = messages[messages.length - 1];
  const showChips = !busy && !engine.done && last.role === "assistant" && last.chips;

  return (
    <div className="mx-auto grid max-w-6xl gap-5 lg:h-[calc(100dvh-3rem)] lg:grid-cols-[1fr_320px]">
      <section aria-label="Consultation chat" className="flex h-[calc(100dvh-7rem)] min-h-[30rem] flex-col overflow-hidden rounded-3xl border border-line bg-white lg:h-auto">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-pine font-display font-semibold text-white">M</span>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight">AI consultation</h1>
              <p className="flex items-center gap-1.5 text-xs text-ink-faint"><span className="h-1.5 w-1.5 rounded-full bg-pine-light" /> MediAssist · online</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {urgency && <UrgencyBadge level={urgency} />}
            <button onClick={restart} className="rounded-lg p-2 text-ink-faint hover:bg-mist hover:text-ink" aria-label="Start over" title="Start over">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" role="log" aria-live="polite" aria-label="Conversation">
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex"}>
              <p className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed sm:max-w-[75%] ${m.role === "user" ? "rounded-br-md bg-pine text-white" : "rounded-bl-md bg-mist"}`}>
                {m.text}
              </p>
            </div>
          ))}
          {busy && (
            <div className="flex" aria-label="MediAssist is typing">
              <span className="flex gap-1 rounded-2xl rounded-bl-md bg-mist px-4 py-3.5">
                {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-faint" style={{ animationDelay: `${i * 150}ms` }} />)}
              </span>
            </div>
          )}
          {showChips && (
            <div className="flex flex-wrap gap-2">
              {last.chips!.map((c) => (
                <button key={c} onClick={() => send(c)} className="rounded-full border border-pine/30 bg-white px-3.5 py-1.5 text-sm font-medium text-pine hover:bg-pine hover:text-white">
                  {c}
                </button>
              ))}
            </div>
          )}
          {engine.emergency && <EmergencyCard />}
          {savedId && (
            <div className="rounded-2xl border border-line bg-paper p-4">
              <p className="font-semibold">{engine.emergency ? "Your notes are saved." : "Your summary is ready."}</p>
              <p className="mt-0.5 text-sm text-ink-soft">Consultation {savedId} is saved to your history.</p>
              <Link href={`/summary/${savedId}`} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-pine-dark">
                View summary <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="flex items-center gap-2 border-t border-line p-3"
        >
          <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => onFile(e.target.files)} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={engine.done} className="rounded-xl p-2.5 text-ink-soft hover:bg-mist disabled:opacity-40" aria-label="Attach a medical report">
            <Paperclip className="h-5 w-5" aria-hidden="true" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={engine.done}
            placeholder={engine.done ? "This consultation has ended" : "Type your symptoms…"}
            aria-label="Your message"
            className={inputCls}
          />
          <button type="button" onClick={toggleVoice} disabled={engine.done} aria-pressed={listening} className={`rounded-xl p-2.5 disabled:opacity-40 ${listening ? "bg-signal text-white" : "text-ink-soft hover:bg-mist"}`} aria-label={listening ? "Stop voice input" : "Start voice input"}>
            <Mic className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="submit" disabled={!input.trim() || busy || engine.done} className="rounded-xl bg-pine p-2.5 text-white hover:bg-pine-dark disabled:opacity-40" aria-label="Send message">
            <SendHorizontal className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </section>

      <div className="lg:overflow-y-auto">
        <TriagePanel engine={engine} urgency={urgency} />
      </div>
    </div>
  );
}
