/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Activities — past events PrintPro took part in (booths, live printing, official merch).
 *  Add an event: copy one block below, put photos in public/images/activities/<slug>/,
 *  and set draft: false to publish. Newest events show first (sorted by date).
 *  draft: true = visible only when running locally (npm run dev), hidden on the live site.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { dateLocale, pick, type Locale, type Text } from "@/lib/i18n";

export type Activity = {
  slug: string;            // URL: /activities/<slug>/
  title: Text;             // event name — a string, or { th, en }
  date: string;            // start date: YYYY-MM-DD, or YYYY-MM if only the month is known
  endDate?: string;        // last day, if more than one day
  location?: Text;
  role?: Text;             // what PrintPro did, e.g. "Live printing booth", "Official merch partner"
  summary: Text;           // 1–2 sentences for the card
  body?: Text[];           // paragraphs on the event page
  cover: string;           // main photo (landscape works best)
  gallery?: string[];      // more photos
  video?: { src: string; poster?: string }; // short clip (MP4, H.264), shown on the event page
  tags?: Text[];           // e.g. ["DTG live printing", "Screen print"]
  draft?: boolean;
};

export const activities: Activity[] = [
  {
    slug: "heavy-weight-2025",
    title: "ร็อคทุกที่ เฮฟวี่ทุกดอก — HEAVY WEIGHT",
    date: "2025-12",
    summary: {
      en: "A night of rock and heavy music, with the stage set up as a boxing ring.",
      th: "ค่ำคืนแห่งดนตรีร็อกและเฮฟวี่ บนเวทีที่จัดเป็นสังเวียนมวย",
    },
    cover: "/images/activities/heavy-weight-2025/photo-1.jpg",
    gallery: ["/images/activities/heavy-weight-2025/photo-2.jpg"],
    video: { src: "/images/activities/heavy-weight-2025/highlight.mp4", poster: "/images/activities/heavy-weight-2025/highlight-poster.jpg" },
  },
];

const showDrafts = process.env.NODE_ENV !== "production";
export const published = () =>
  activities.filter((a) => showDrafts || !a.draft).sort((a, b) => b.date.localeCompare(a.date));

const fmt = (d: string, lang: Locale) =>
  d.length === 7
    ? new Date(`${d}-01T00:00:00`).toLocaleDateString(dateLocale(lang), { month: "short", year: "numeric" })
    : new Date(`${d}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric" });
/** "Dec 2025 · Bangkok" — date plus location when known. */
export const meta = (a: Activity, lang: Locale) => [dateRange(a, lang), a.location && pick(a.location, lang)].filter(Boolean).join(" · ");
export const dateRange = (a: Activity, lang: Locale) => (a.endDate ? `${fmt(a.date, lang)} – ${fmt(a.endDate, lang)}` : fmt(a.date, lang));
