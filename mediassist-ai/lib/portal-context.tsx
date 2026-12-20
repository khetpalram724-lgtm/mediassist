"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SEED_CONSULTATIONS } from "./mock-data";
import type { Consultation } from "./types";

type Feedback = "helpful" | "not-helpful";

interface PortalValue {
  ready: boolean;
  consultations: Consultation[];
  feedback: Record<string, Feedback>;
  nextId: () => string;
  addConsultation: (c: Consultation) => void;
  setFeedback: (id: string, f: Feedback) => void;
  getById: (id: string) => Consultation | undefined;
}

const Ctx = createContext<PortalValue | null>(null);
const KEY = "mediassist:consultations";
const FB_KEY = "mediassist:feedback";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep data in memory only */
  }
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Consultation[]>([]);
  const [feedback, setFeedbackState] = useState<Record<string, Feedback>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSaved(read<Consultation[]>(KEY, []));
    setFeedbackState(read<Record<string, Feedback>>(FB_KEY, {}));
    setReady(true);
  }, []);

  const consultations = useMemo(() => [...saved, ...SEED_CONSULTATIONS], [saved]);

  const nextId = useCallback(() => `MED-${1024 + saved.length}`, [saved.length]);
  const addConsultation = useCallback((c: Consultation) => {
    setSaved((prev) => {
      const next = [c, ...prev.filter((p) => p.id !== c.id)];
      write(KEY, next);
      return next;
    });
  }, []);
  const setFeedback = useCallback((id: string, f: Feedback) => {
    setFeedbackState((prev) => {
      const next = { ...prev, [id]: f };
      write(FB_KEY, next);
      return next;
    });
  }, []);
  const getById = useCallback((id: string) => consultations.find((c) => c.id === id), [consultations]);

  const value = useMemo(
    () => ({ ready, consultations, feedback, nextId, addConsultation, setFeedback, getById }),
    [ready, consultations, feedback, nextId, addConsultation, setFeedback, getById],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePortal(): PortalValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePortal must be used inside PortalProvider");
  return v;
}
