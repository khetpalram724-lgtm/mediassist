# MediAssist AI: frontend

Patient portal built with Next.js 14 (App Router), TypeScript and Tailwind CSS.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_EMERGENCY_NUMBER` for your country.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/login`, `/signup` | Authentication screens (no backend yet) |
| `/dashboard` | Overview, recent consultations, alerts |
| `/consultation` | AI chat with live urgency panel, voice, report upload |
| `/summary/[id]` | Assessment and final summary, PDF download (print), feedback |
| `/doctors` | Nearby clinics with map, filters, directions, calls |
| `/history` | Consultations, conditions, allergies, medicines, reports |

## Connecting the backend

- **Gemini**: edit `lib/api.ts` (`getAssistantReply`). The local rules engine in `lib/assistant.ts` is a stand-in; delete it once your `/api/chat` endpoint returns the same `StepResult` shape. Keep the Gemini key on the server.
- **Auth and data**: `lib/portal-context.tsx` currently stores new consultations in `localStorage`. Replace it with Supabase queries.
- **Google Maps**: `components/DoctorMap.tsx` is an illustrated map. Swap it for the Maps JavaScript API and Places API with the same props.
- **PDF**: "Download PDF" uses the browser print dialog with print styles. Replace with server-side PDF generation if you need branded reports.

## Safety notes

Emergency phrases and breathing answers end the chat and show emergency guidance. Location is only used on `/doctors` and never passed to the assistant. Have clinicians review the triage rules before any real use.
