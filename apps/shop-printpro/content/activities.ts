/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Activities — past events PrintPro took part in (booths, live printing, official merch).
 *  Add an event: copy one block below, put photos in public/images/activities/<slug>/,
 *  and set draft: false to publish. Newest events show first (sorted by date).
 *  draft: true = visible only when running locally (npm run dev), hidden on the live site.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type Activity = {
  slug: string;            // URL: /activities/<slug>/
  title: string;           // event name
  date: string;            // start date, YYYY-MM-DD
  endDate?: string;        // last day, if more than one day
  location: string;
  role: string;            // what PrintPro did, e.g. "Live printing booth", "Official merch partner"
  summary: string;         // 1–2 sentences for the card
  body?: string[];         // paragraphs on the event page
  cover: string;           // main photo (landscape works best)
  gallery?: string[];      // more photos
  tags?: string[];         // e.g. ["DTG live printing", "Screen print"]
  draft?: boolean;
};

export const activities: Activity[] = [
  {
    slug: "example-event",
    title: "[TODO] Event name",
    date: "2026-11-01",
    location: "[TODO] Venue, Bangkok",
    role: "[TODO] Live printing booth",
    summary: "[TODO] One or two sentences about what we did at this event.",
    body: ["[TODO] A short story of the event: what we printed, how many pieces, highlights."],
    cover: "",
    gallery: [],
    tags: ["DTG live printing"],
    draft: true,
  },
];

const showDrafts = process.env.NODE_ENV !== "production";
export const published = () =>
  activities.filter((a) => showDrafts || !a.draft).sort((a, b) => b.date.localeCompare(a.date));

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const dateRange = (a: Activity) => (a.endDate ? `${fmt(a.date)} – ${fmt(a.endDate)}` : fmt(a.date));
