import type { Doctor } from "@/lib/types";

/**
 * Illustrated map so the page works without an API key.
 * To use Google Maps, replace this component with one that loads the
 * Maps JavaScript API (key: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) and renders
 * a marker per doctor, keeping the same props.
 */
export function DoctorMap({
  doctors,
  selectedId,
  onSelect,
  located,
}: {
  doctors: Doctor[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  located: boolean;
}) {
  return (
    <div className="relative aspect-[10/7] w-full overflow-hidden rounded-3xl border border-line bg-[#E6EFEA]">
      <svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect x="6" y="8" width="20" height="14" rx="3" fill="#CFE6D8" />
        <rect x="62" y="52" width="26" height="12" rx="3" fill="#CFE6D8" />
        <path d="M-2 58 C 20 48, 36 66, 56 56 S 90 40, 102 46" stroke="#BFD8E0" strokeWidth="6" fill="none" strokeLinecap="round" />
        <g stroke="#fff" strokeLinecap="round" fill="none">
          <path d="M0 35 H100" strokeWidth="2.6" />
          <path d="M50 0 V70" strokeWidth="2.6" />
          <path d="M0 12 L100 24" strokeWidth="1.6" />
          <path d="M0 62 L100 68" strokeWidth="1.6" />
          <path d="M28 0 V70" strokeWidth="1.2" />
          <path d="M72 0 V70" strokeWidth="1.2" />
          <path d="M0 22 H100" strokeWidth="1" />
          <path d="M0 48 H100" strokeWidth="1" />
        </g>
      </svg>

      {located && (
        <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: `${(38 / 70) * 100}%` }} role="img" aria-label="Your location">
          <span className="absolute inset-0 -m-3 animate-ping rounded-full bg-[#2F6F8F]/30" />
          <span className="relative block h-4 w-4 rounded-full border-[3px] border-white bg-[#2F6F8F]" />
        </span>
      )}

      {doctors.map((d, i) => {
        const sel = d.id === selectedId;
        return (
          <button
            key={d.id}
            onClick={() => onSelect(d.id)}
            aria-label={`${d.name}, ${d.distanceKm} kilometres away`}
            aria-pressed={sel}
            className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-sm font-semibold transition-transform ${
              sel ? "z-10 h-10 w-10 scale-110 border-white bg-pine text-white" : "h-8 w-8 border-pine bg-white text-pine hover:scale-110"
            } ${d.kind === "Hospital" && !sel ? "border-signal text-signal" : ""}`}
            style={{ left: `${d.x}%`, top: `${(d.y / 70) * 100}%` }}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
