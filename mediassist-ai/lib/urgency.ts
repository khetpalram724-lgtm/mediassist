import type { Urgency } from "./types";

export const URGENCY_ORDER: Urgency[] = ["self-care", "see-doctor", "urgent", "emergency"];

export const URGENCY_META: Record<
  Urgency,
  { label: string; short: string; bar: string; chip: string; panel: string }
> = {
  "self-care": {
    label: "Self-care at home",
    short: "Self-care",
    bar: "bg-pine-light",
    chip: "bg-mint text-pine-dark",
    panel: "bg-mint/60 border-pine/20 text-pine-dark",
  },
  "see-doctor": {
    label: "See a doctor soon",
    short: "Doctor visit",
    bar: "bg-[#D39A1E]",
    chip: "bg-caution-soft text-caution",
    panel: "bg-caution-soft/70 border-caution/20 text-caution",
  },
  urgent: {
    label: "Get care today",
    short: "Urgent",
    bar: "bg-[#D2691E]",
    chip: "bg-urgent-soft text-urgent",
    panel: "bg-urgent-soft/70 border-urgent/20 text-urgent",
  },
  emergency: {
    label: "Emergency care now",
    short: "Emergency",
    bar: "bg-signal",
    chip: "bg-signal-soft text-signal",
    panel: "bg-signal-soft border-signal/25 text-signal",
  },
};
