export const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-[15px] font-semibold text-ink transition-colors hover:border-pine/40 hover:bg-mist";

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function sentence(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
