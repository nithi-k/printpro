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
  date: string;            // start date: YYYY-MM-DD, or YYYY-MM if only the month is known
  endDate?: string;        // last day, if more than one day
  location?: string;
  role?: string;           // what PrintPro did, e.g. "Live printing booth", "Official merch partner"
  summary: string;         // 1–2 sentences for the card
  body?: string[];         // paragraphs on the event page
  cover: string;           // main photo (landscape works best)
  gallery?: string[];      // more photos
  video?: { src: string; poster?: string }; // short clip (MP4, H.264), shown on the event page
  tags?: string[];         // e.g. ["DTG live printing", "Screen print"]
  draft?: boolean;
};

export const activities: Activity[] = [
  {
    slug: "heavy-weight-2025",
    title: "ร็อคทุกที่ เฮฟวี่ทุกดอก — HEAVY WEIGHT",
    date: "2025-12",
    summary: "A night of rock and heavy music, with the stage set up as a boxing ring.",
    cover: "/images/activities/heavy-weight-2025/photo-1.jpg",
    gallery: ["/images/activities/heavy-weight-2025/photo-2.jpg"],
    video: { src: "/images/activities/heavy-weight-2025/highlight.mp4", poster: "/images/activities/heavy-weight-2025/highlight-poster.jpg" },
  },
];

const showDrafts = process.env.NODE_ENV !== "production";
export const published = () =>
  activities.filter((a) => showDrafts || !a.draft).sort((a, b) => b.date.localeCompare(a.date));

const fmt = (d: string) =>
  d.length === 7
    ? new Date(`${d}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
    : new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
/** "Dec 2025 · Bangkok" — date plus location when known. */
export const meta = (a: Activity) => [dateRange(a), a.location].filter(Boolean).join(" · ");
export const dateRange = (a: Activity) => (a.endDate ? `${fmt(a.date)} – ${fmt(a.endDate)}` : fmt(a.date));
