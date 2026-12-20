"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Clock, LocateFixed, Lock, Navigation, Phone, Star } from "lucide-react";
import { DoctorMap } from "@/components/DoctorMap";
import { DOCTORS } from "@/lib/mock-data";
import { btnGhost, btnPrimary } from "@/lib/ui";

const SPECIALTIES = ["All", ...Array.from(new Set(DOCTORS.map((d) => d.specialty)))];

export default function DoctorsPage() {
  const [specialty, setSpecialty] = useState("All");
  const [openNow, setOpenNow] = useState(false);
  const [selected, setSelected] = useState<string | null>("d1");
  const [located, setLocated] = useState(false);
  const [geoMsg, setGeoMsg] = useState("");
  const [booked, setBooked] = useState<string | null>(null);

  const list = useMemo(
    () =>
      DOCTORS.filter((d) => (specialty === "All" || d.specialty === specialty) && (!openNow || d.open)).sort(
        (a, b) => a.distanceKm - b.distanceKm,
      ),
    [specialty, openNow],
  );

  function locate() {
    if (!navigator.geolocation) {
      setGeoMsg("Location isn’t available in this browser. Showing results near your profile area.");
      setLocated(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => { setLocated(true); setGeoMsg("Using your current location."); },
      () => { setLocated(true); setGeoMsg("Permission denied. Showing results near your profile area."); },
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Nearby doctors</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Your location is used here only. It is never shared with the AI.</p>
        </div>
        <button onClick={locate} className={btnGhost}><LocateFixed className="h-4 w-4" aria-hidden="true" /> {located ? "Update my location" : "Use my location"}</button>
      </div>
      {geoMsg && <p className="mt-2 text-sm text-ink-faint" role="status">{geoMsg}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by specialty">
        {SPECIALTIES.map((s) => (
          <button
            key={s}
            onClick={() => setSpecialty(s)}
            aria-pressed={specialty === s}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${specialty === s ? "border-pine bg-pine text-white" : "border-line bg-white text-ink-soft hover:border-pine/40"}`}
          >
            {s}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm font-medium text-ink-soft">
          <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} className="h-4 w-4 accent-[#0E5A4A]" /> Open now
        </label>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <DoctorMap doctors={list} selectedId={selected} onSelect={setSelected} located={located} />
          <p className="mt-2 text-xs text-ink-faint">Illustrative map. Connect Google Maps to show real positions.</p>
        </div>

        <ul className="space-y-3" aria-label="Results">
          {list.length === 0 && (
            <li className="rounded-2xl border border-line bg-white p-6 text-center text-ink-soft">
              No results for these filters. Try another specialty or turn off “Open now”.
            </li>
          )}
          {list.map((d, i) => {
            const sel = d.id === selected;
            return (
              <li key={d.id}>
                <article
                  onClick={() => setSelected(d.id)}
                  className={`cursor-pointer rounded-2xl border bg-white p-4 transition-colors ${sel ? "border-pine ring-2 ring-pine/15" : "border-line hover:border-pine/40"}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 font-display text-sm font-semibold ${d.kind === "Hospital" ? "border-signal text-signal" : "border-pine text-pine"}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-lg font-semibold leading-tight">{d.name}</h2>
                      <p className="text-sm text-ink-soft">{d.specialty} · {d.facility}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <span className="font-semibold">{d.distanceKm} km</span>
                        <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-[#D39A1E] text-[#D39A1E]" aria-hidden="true" /> {d.rating} <span className="text-ink-faint">({d.reviews})</span></span>
                        <span className={`flex items-center gap-1 ${d.open ? "text-pine" : "text-ink-faint"}`}><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {d.hours}</span>
                      </p>
                      <p className="mt-1 text-sm text-ink-faint">{d.address}</p>
                    </div>
                  </div>
                  {sel && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${d.facility}, ${d.address}`)}`} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                        <Navigation className="h-4 w-4" aria-hidden="true" /> Directions
                      </a>
                      <a href={`tel:${d.phone.replace(/\s/g, "")}`} className={btnGhost}><Phone className="h-4 w-4" aria-hidden="true" /> {d.phone}</a>
                      {d.booking && (
                        <button onClick={(e) => { e.stopPropagation(); setBooked(d.id); }} className={btnGhost} disabled={booked === d.id}>
                          <CalendarCheck className="h-4 w-4" aria-hidden="true" /> {booked === d.id ? "Request sent" : "Request appointment"}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
