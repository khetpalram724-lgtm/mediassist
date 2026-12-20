/**
 * Local stand-in for the Gemini-powered backend.
 * The UI only talks to `getAssistantReply` in lib/api.ts, so you can replace
 * this whole file with calls to your real /api/chat endpoint later.
 */
import type { Assessment, Consultation, Possibility, Urgency } from "./types";
import { sentence } from "./ui";

export type QuestionKey =
  | "duration"
  | "severity"
  | "temperature"
  | "breathing"
  | "medication"
  | "conditions";

export interface EngineState {
  symptoms: string[];
  answers: Partial<Record<QuestionKey, string>>;
  pending?: QuestionKey;
  emergency: boolean;
  done: boolean;
}

export interface StepResult {
  state: EngineState;
  reply: string;
  chips?: string[];
  assessment?: Assessment;
}

export const initialState: EngineState = { symptoms: [], answers: {}, emergency: false, done: false };

export const QUESTION_LABELS: Record<QuestionKey, string> = {
  duration: "Duration",
  severity: "Severity",
  temperature: "Temperature",
  breathing: "Breathing or chest pain",
  medication: "Medication taken",
  conditions: "Existing conditions",
};

interface Question {
  key: QuestionKey;
  text: string;
  chips: string[];
  applies?: (s: EngineState) => boolean;
}

const QUESTIONS: Question[] = [
  {
    key: "duration",
    text: "How long have you had these symptoms?",
    chips: ["Since today", "1–2 days", "3–5 days", "More than a week"],
  },
  {
    key: "severity",
    text: "How would you rate the symptoms right now?",
    chips: ["Mild", "Moderate", "Severe"],
  },
  {
    key: "temperature",
    text: "Have you measured your temperature? If so, what was the reading?",
    chips: ["38 °C", "39 °C", "Haven’t measured", "No fever"],
    applies: (s) => s.symptoms.includes("Fever"),
  },
  {
    key: "breathing",
    text: "Are you having any difficulty breathing or chest pain?",
    chips: ["No", "Mild chest tightness", "Yes, difficulty breathing"],
  },
  {
    key: "medication",
    text: "Have you taken any medication for this?",
    chips: ["None", "Paracetamol", "Something else"],
  },
  {
    key: "conditions",
    text: "Do you have any existing medical conditions or allergies?",
    chips: ["None", "Asthma", "Diabetes", "Heart condition"],
  },
];

export const STARTER_CHIPS = ["Fever and cough", "Headache", "Stomach pain", "Sore throat"];

const SYMPTOM_PATTERNS: [string, RegExp][] = [
  ["Fever", /fever|feverish|chills|high temp/i],
  ["Cough", /cough/i],
  ["Headache", /headache|head hurts|migraine/i],
  ["Sore throat", /sore throat|throat (pain|hurts)/i],
  ["Stomach pain", /stomach|abdominal|belly|tummy/i],
  ["Nausea", /nausea|nauseous|vomit|throwing up/i],
  ["Diarrhea", /diarrh/i],
  ["Fatigue", /tired|fatigue|exhaust|weak/i],
  ["Body aches", /body ache|aching|muscle pain/i],
  ["Runny nose", /runny nose|congest|stuffy|sneez/i],
  ["Shortness of breath", /short(ness)? of breath|breathless|difficulty breathing|can'?t breathe|cannot breathe/i],
  ["Chest pain", /chest (pain|tight|pressure)/i],
  ["Rash", /rash|itch/i],
];

const EMERGENCY_RE =
  /can'?t breathe|cannot breathe|struggling to breathe|severe chest pain|crushing chest|unconscious|passed out|seizure|confus(ed|ion)|slurred|face drooping|suicid|want to die|kill myself|coughing (up )?blood|vomiting blood|heavy bleeding|throat (is )?swelling/i;

const NEGATIVE = /^\s*(no|none|nil|nope|nothing)\b/i;
const DUR_RE =
  /(\d+|a couple of|a few|an?|one|two|three|four|five|six|seven)\s*(?:-|to|–)?\s*(hour|day|week|month)s?|since (yesterday|last night|this morning)|yesterday/i;

const NUM: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, "a few": 3, "a couple of": 2,
};
const UNIT_DAYS: Record<string, number> = { hour: 1 / 24, day: 1, week: 7, month: 30 };

function durationDays(text?: string): number {
  if (!text) return 0;
  const t = text.toLowerCase();
  if (/yesterday|last night/.test(t)) return 1;
  if (/today|this morning/.test(t)) return 0.5;
  const m = t.match(/(\d+|a couple of|a few|an?|one|two|three|four|five|six|seven)\s*(?:-|to|–)?\s*(hour|day|week|month)s?/);
  if (!m) return 0;
  const n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : NUM[m[1]] ?? 1;
  return n * UNIT_DAYS[m[2]];
}

function parseTemp(text: string): number | undefined {
  const m = text.match(/(\d{2,3}(?:\.\d)?)\s*(?:°|º|degrees?)?\s*([cf])?/i);
  if (!m) return undefined;
  let v = parseFloat(m[1]);
  const unit = m[2]?.toLowerCase();
  if (unit === "f" || v >= 95) v = ((v - 32) * 5) / 9;
  return v >= 34 && v <= 43 ? Math.round(v * 10) / 10 : undefined;
}

/** 0 = none, 1 = mild tightness, 2 = difficulty breathing */
function breathingLevel(a?: string): 0 | 1 | 2 {
  if (!a || NEGATIVE.test(a)) return 0;
  if (/mild|slight|a bit|tight|some/i.test(a) && !/difficulty breathing/i.test(a)) return 1;
  if (/yes|difficult|can'?t|cannot|struggl|severe|short/i.test(a)) return 2;
  return 0;
}

export function progress(state: EngineState): { answered: number; total: number } {
  const applicable = QUESTIONS.filter((q) => q.applies?.(state) ?? true);
  return { answered: applicable.filter((q) => state.answers[q.key]).length, total: applicable.length };
}

export function respond(prev: EngineState, text: string): StepResult {
  const state: EngineState = { ...prev, symptoms: [...prev.symptoms], answers: { ...prev.answers } };
  const hadSymptoms = prev.symptoms.length > 0;

  if (state.pending) state.answers[state.pending] = text.trim();
  const freeText = state.pending !== "medication" && state.pending !== "conditions";
  state.pending = undefined;

  if (freeText) {
    for (const [label, re] of SYMPTOM_PATTERNS) {
      if (re.test(text) && !state.symptoms.includes(label)) state.symptoms.push(label);
    }
    if (!state.answers.duration) {
      const d = text.match(DUR_RE);
      if (d) state.answers.duration = d[0];
    }
    if (!state.answers.temperature && /°|degree|temp|fever/i.test(text)) {
      const t = parseTemp(text);
      if (t !== undefined) {
        state.answers.temperature = text.trim();
        if (t >= 37.5 && !state.symptoms.includes("Fever")) state.symptoms.push("Fever");
      }
    }
  }

  if (EMERGENCY_RE.test(text) || breathingLevel(state.answers.breathing) === 2) state.emergency = true;

  if (state.emergency) {
    state.done = true;
    return {
      state,
      reply:
        "What you’ve described can be a sign of a serious condition. Please get emergency care now instead of continuing this chat. Call your local emergency number or go to the nearest emergency department, and ask someone nearby to stay with you.",
      assessment: buildAssessment(state),
    };
  }

  if (state.symptoms.length === 0) {
    return {
      state,
      reply:
        "Thanks for telling me. I couldn’t pick out a specific symptom yet. What are you feeling, and where? For example: “fever and cough”, “stomach pain”, or “headache since yesterday”.",
      chips: STARTER_CHIPS,
    };
  }

  const next = QUESTIONS.find((q) => !state.answers[q.key] && (q.applies?.(state) ?? true));
  if (next) {
    state.pending = next.key;
    const lead = hadSymptoms
      ? "Got it. "
      : `Thanks. I’ve noted ${state.symptoms.map((s) => s.toLowerCase()).join(", ")}. A few questions will help me understand this better. `;
    return { state, reply: lead + next.text, chips: next.chips };
  }

  state.done = true;
  const assessment = buildAssessment(state);
  const closing: Record<Urgency, string> = {
    "self-care":
      "That’s everything I need. Based on what you’ve shared, rest and self-care at home look reasonable. Your summary lists the warning signs to watch for.",
    "see-doctor":
      "That’s everything I need. I’d suggest seeing a doctor in the next day or two. Your summary has the details and nearby options.",
    urgent:
      "That’s everything I need. I’d suggest getting medical care today. Your summary has the details and nearby options.",
    emergency: "",
  };
  return { state, reply: closing[assessment.urgency], assessment };
}

function possibilitiesFor(symptoms: string[]): { group: string; list: Possibility[] } {
  const has = (...s: string[]) => s.some((x) => symptoms.includes(x));
  if (has("Fever", "Cough", "Sore throat", "Runny nose")) {
    return {
      group: "These symptoms may be consistent with a respiratory infection.",
      list: [
        { name: "Viral respiratory infection", likelihood: "Higher", note: "Common colds and similar viruses often cause fever, cough and headache." },
        { name: "Influenza", likelihood: "Moderate", note: "Tends to start suddenly with fever, aches and tiredness." },
        { name: "COVID-19", likelihood: "Moderate", note: "Can look like a cold or flu. Only a test can tell them apart." },
        { name: "Bacterial chest or throat infection", likelihood: "Lower", note: "More likely if symptoms last over a week or get worse after improving." },
      ],
    };
  }
  if (has("Stomach pain", "Nausea", "Diarrhea")) {
    return {
      group: "These symptoms may be consistent with a stomach or gut problem.",
      list: [
        { name: "Viral gastroenteritis", likelihood: "Higher", note: "A stomach bug that usually settles within a few days." },
        { name: "Food-related illness", likelihood: "Moderate", note: "More likely if others who ate the same food are unwell." },
        { name: "Indigestion or gastritis", likelihood: "Moderate", note: "Often linked to spicy food, stress or some medicines." },
        { name: "Another abdominal condition", likelihood: "Lower", note: "Sharp, worsening or lower-right pain needs in-person assessment." },
      ],
    };
  }
  if (has("Headache")) {
    return {
      group: "These symptoms may be consistent with a common headache pattern.",
      list: [
        { name: "Tension-type headache", likelihood: "Higher", note: "Often tied to stress, posture or poor sleep." },
        { name: "Dehydration or tiredness", likelihood: "Moderate", note: "Check how much you’ve been drinking and sleeping." },
        { name: "Migraine", likelihood: "Moderate", note: "More likely with nausea, light sensitivity or one-sided pain." },
        { name: "Another cause", likelihood: "Lower", note: "Such as sinus problems or eye strain." },
      ],
    };
  }
  if (has("Rash")) {
    return {
      group: "These symptoms may be consistent with a skin reaction.",
      list: [
        { name: "Allergic or irritant reaction", likelihood: "Higher", note: "Often follows a new product, food or plant." },
        { name: "Eczema or dermatitis", likelihood: "Moderate", note: "Itchy, dry patches that come and go." },
        { name: "Viral rash", likelihood: "Moderate", note: "Can appear with a fever or cold." },
        { name: "Another skin condition", likelihood: "Lower", note: "A doctor can examine it in person." },
      ],
    };
  }
  return {
    group: "These symptoms are common and have many possible causes.",
    list: [
      { name: "General viral illness", likelihood: "Moderate", note: "Mild viruses can cause tiredness and aches." },
      { name: "Stress or lack of sleep", likelihood: "Moderate", note: "Both can cause fatigue and general discomfort." },
      { name: "Something not covered here", likelihood: "Lower", note: "A doctor can look at the full picture." },
    ],
  };
}

const WARNING_SIGNS = [
  "Difficulty breathing or severe chest pain",
  "Confusion, fainting or trouble staying awake",
  "A stiff neck with fever, or a rash that doesn’t fade when pressed",
  "Symptoms that quickly get worse",
];

export function buildAssessment(state: EngineState): Assessment {
  const a = state.answers;
  const temp = parseTemp(a.temperature ?? "");
  const days = durationDays(a.duration);
  const br = breathingLevel(a.breathing);

  let score = 0;
  if (temp !== undefined) score += temp >= 39.5 ? 3 : temp >= 38 ? 1 : 0;
  if (days >= 5) score += 1;
  if (days >= 10) score += 1;
  if (/severe/i.test(a.severity ?? "")) score += 2;
  else if (/moderate/i.test(a.severity ?? "")) score += 1;
  if (a.conditions && !NEGATIVE.test(a.conditions)) score += 1;
  if (br === 1) score += 2;

  let urgency: Urgency = score >= 4 ? "urgent" : score >= 2 ? "see-doctor" : "self-care";
  if (days >= 7 && urgency === "self-care") urgency = "see-doctor";
  if (state.emergency) urgency = "emergency";

  const steps: Record<Urgency, string[]> = {
    "self-care": [
      "Rest and drink fluids regularly.",
      "Check your temperature morning and evening and note any change.",
      "Ask a pharmacist about over-the-counter relief that suits you.",
      "Book a visit if symptoms last more than a few days or get worse.",
    ],
    "see-doctor": [
      "Arrange an in-person appointment in the next 1–2 days.",
      "Keep resting and drinking fluids until then.",
      "Write down when symptoms started and how they’ve changed.",
      "Bring a list of any medicines you take.",
    ],
    urgent: [
      "Get medical assessment today at a clinic or urgent care centre.",
      "Don’t wait to see if it improves on its own.",
      "Have someone with you if you can.",
      "Go to emergency care if any warning sign below appears.",
    ],
    emergency: [
      "Call your local emergency number now.",
      "Don’t drive yourself if you feel faint or unwell.",
      "Tell responders your symptoms and any conditions or allergies.",
    ],
  };
  const within: Record<Urgency, string> = {
    "self-care": "If not improving in 3–5 days",
    "see-doctor": "Within 1–2 days",
    urgent: "Today",
    emergency: "Right now",
  };

  if (urgency === "emergency") {
    return {
      urgency,
      summary:
        "Some of what you reported can signal a serious problem. This can’t be assessed safely through chat, so the priority is in-person emergency care.",
      possibilities: [],
      nextSteps: steps.emergency,
      warningSigns: WARNING_SIGNS,
      seeDoctorWithin: within.emergency,
    };
  }

  const { group, list } = possibilitiesFor(state.symptoms);
  const listText = state.symptoms.map((s) => s.toLowerCase()).join(", ");
  const dur = a.duration ? (/^since|^yesterday/i.test(a.duration) ? ` ${a.duration.toLowerCase()}` : ` for ${a.duration.toLowerCase()}`) : "";
  const tail: Record<Urgency, string> = {
    "self-care": "Home care is usually enough, and symptoms often settle within a few days.",
    "see-doctor": "A clinician should check this in person to find the cause.",
    urgent: "Together, the details you gave mean you should be assessed today.",
    emergency: "",
  };

  return {
    urgency,
    summary: `You reported ${listText}${dur}. ${group} These are possibilities, not confirmed diagnoses. ${tail[urgency]}`,
    possibilities: list,
    nextSteps: steps[urgency],
    warningSigns: WARNING_SIGNS,
    seeDoctorWithin: within[urgency],
  };
}

export function consultationFromState(id: string, date: string, state: EngineState): Consultation {
  const answers: Record<string, string> = {};
  (Object.keys(QUESTION_LABELS) as QuestionKey[]).forEach((k) => {
    const v = state.answers[k];
    if (v) answers[QUESTION_LABELS[k]] = v;
  });
  const title = state.symptoms.length ? sentence(state.symptoms.slice(0, 3).join(", ")) : "General check-in";
  return { id, date, title, symptoms: state.symptoms, answers, assessment: buildAssessment(state) };
}
