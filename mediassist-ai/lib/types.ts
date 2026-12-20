export type Urgency = "self-care" | "see-doctor" | "urgent" | "emergency";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  chips?: string[];
}

export interface Possibility {
  name: string;
  likelihood: "Higher" | "Moderate" | "Lower";
  note: string;
}

export interface Assessment {
  urgency: Urgency;
  summary: string;
  possibilities: Possibility[];
  nextSteps: string[];
  warningSigns: string[];
  seeDoctorWithin: string;
}

export interface Consultation {
  id: string;
  date: string; // ISO date, e.g. 2026-12-02
  title: string;
  symptoms: string[];
  answers: Record<string, string>;
  assessment: Assessment;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  facility: string;
  kind: "Clinic" | "Hospital";
  address: string;
  phone: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  open: boolean;
  hours: string;
  booking: boolean;
  x: number; // map position, 0-100
  y: number; // map position, 0-70
}
