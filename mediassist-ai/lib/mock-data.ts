import { consultationFromState, type EngineState } from "./assistant";
import type { Consultation, Doctor } from "./types";

export const PATIENT = {
  name: "Alex Morgan",
  first: "Alex",
  age: 34,
  gender: "Female",
  location: "Riverside",
  blood: "O+",
};

function seed(id: string, date: string, symptoms: string[], answers: EngineState["answers"]): Consultation {
  return consultationFromState(id, date, { symptoms, answers, emergency: false, done: true });
}

export const SEED_CONSULTATIONS: Consultation[] = [
  seed("MED-1023", "2026-12-02", ["Headache", "Fatigue"], {
    duration: "3 days", severity: "Mild", breathing: "No", medication: "None", conditions: "None",
  }),
  seed("MED-1022", "2026-11-14", ["Stomach pain", "Nausea"], {
    duration: "5 days", severity: "Moderate", breathing: "No", medication: "Paracetamol", conditions: "None",
  }),
  seed("MED-1021", "2026-09-30", ["Sore throat", "Runny nose"], {
    duration: "4 days", severity: "Mild", breathing: "No", medication: "None", conditions: "Seasonal allergies",
  }),
];

export const ALERTS = [
  { id: "a1", title: "Flu vaccine due", body: "Your last dose was over 12 months ago.", tone: "caution" as const },
  { id: "a2", title: "Review your allergy list", body: "Check that penicillin is still listed.", tone: "pine" as const },
  { id: "a3", title: "Follow up on MED-1022", body: "Stomach pain lasted 5 days. Did it clear up?", tone: "caution" as const },
];

export const CONDITIONS = [
  { name: "Seasonal allergic rhinitis", since: "2019", status: "Managed" },
  { name: "Mild asthma", since: "2012", status: "Stable" },
];
export const ALLERGIES = [
  { name: "Penicillin", reaction: "Skin rash", severity: "Moderate" },
  { name: "Dust mites", reaction: "Sneezing, itchy eyes", severity: "Mild" },
];
export const MEDICATIONS = [
  { name: "Cetirizine 10 mg", use: "Once daily in allergy season", source: "Added by you" },
  { name: "Salbutamol inhaler", use: "When needed for wheeze", source: "Added by you" },
];
export const REPORTS = [
  { name: "Blood test results.pdf", date: "2026-10-08", size: "324 KB" },
  { name: "Chest X-ray report.pdf", date: "2026-05-19", size: "1.2 MB" },
];

export const DOCTORS: Doctor[] = [
  { id: "d1", name: "Dr. Elena Park", specialty: "General physician", facility: "Riverside Family Clinic", kind: "Clinic", address: "12 Garden Road", phone: "+1 555 0142", distanceKm: 0.8, rating: 4.8, reviews: 212, open: true, hours: "Open until 8 pm", booking: true, x: 58, y: 30 },
  { id: "d2", name: "Dr. Luis Herrera", specialty: "General physician", facility: "Harbour Street Medical", kind: "Clinic", address: "48 Harbour Street", phone: "+1 555 0177", distanceKm: 1.2, rating: 4.6, reviews: 164, open: true, hours: "Open until 9 pm", booking: true, x: 44, y: 52 },
  { id: "d3", name: "Dr. Samir Rahman", specialty: "Pulmonologist", facility: "Northgate Chest Centre", kind: "Clinic", address: "7 Northgate Avenue", phone: "+1 555 0108", distanceKm: 1.6, rating: 4.7, reviews: 148, open: true, hours: "Open until 6 pm", booking: true, x: 34, y: 17 },
  { id: "d4", name: "St. Anne’s Hospital", specialty: "Emergency medicine", facility: "Emergency department", kind: "Hospital", address: "1 Hospital Way", phone: "+1 555 0100", distanceKm: 2.4, rating: 4.4, reviews: 890, open: true, hours: "Open 24 hours", booking: false, x: 78, y: 48 },
  { id: "d5", name: "Dr. Maya Okafor", specialty: "Gastroenterologist", facility: "Greenfield Digestive Health", kind: "Clinic", address: "30 Greenfield Lane", phone: "+1 555 0163", distanceKm: 2.9, rating: 4.9, reviews: 96, open: false, hours: "Opens 9 am tomorrow", booking: true, x: 20, y: 46 },
  { id: "d6", name: "Dr. Priya Nair", specialty: "Dermatologist", facility: "Clearview Skin Clinic", kind: "Clinic", address: "9 Orchard Close", phone: "+1 555 0191", distanceKm: 3.4, rating: 4.5, reviews: 121, open: true, hours: "Open until 5 pm", booking: true, x: 86, y: 14 },
];
