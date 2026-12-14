import Link from "next/link";
import { dateRange, published } from "@/content/activities";
import Photo from "@/components/Photo";

export const metadata = { title: "Activities — PrintPro", description: "Events and festivals PrintPro has taken part in — live printing, booths and official merch." };


export default function Activities() {
  const list = published();
  return (
    <div className="mx-auto max-w-[1100px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">FOR BRANDS & EVENTS</p>
      <h1 className="label text-[44px] leading-[.9] md:text-[80px]">ACTIVITIES</h1>
      <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-white/75 md:text-[17px]">
        Festivals, concerts and brand events where we printed live, ran merch booths and made official merch.
      </p>

      {list.length ? (
        <div className="mt-12 grid gap-x-5 gap-y-12 md:grid-cols-2">
          {list.map((a) => (
            <Link key={a.slug} href={`/activities/${a.slug}/`} className="group block">
              <div className="overflow-hidden">
                <Photo src={a.cover} alt={a.title} className="aspect-[16/10] w-full transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <p className="micro mt-4 font-bold text-pp-glow">{dateRange(a)} · {a.location}</p>
              <p className="label mt-1 text-[22px] leading-tight group-hover:text-pp-glow">{a.title}</p>
              <p className="micro mt-1 text-white/50">{a.role}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/65">{a.summary}</p>
              {a.draft && <p className="micro mt-2 text-amber-300">DRAFT — not shown on the live site</p>}
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-12 border-t border-white/15 pt-10 text-white/60">Our event highlights are coming soon.</p>
      )}

      <div className="mt-16 border-t border-white/15 pt-10">
        <p className="label text-[24px] md:text-[32px]">BRINGING MERCH TO YOUR EVENT?</p>
        <p className="mt-2 text-[14px] text-white/65">Live printing, booths and official merch — tell us about your event.</p>
        <Link href="/merch-partner/#quote" className="label mt-5 inline-block rounded-full bg-pp px-6 py-3 text-[13px] transition hover:brightness-110">GET A QUOTE →</Link>
      </div>
    </div>
  );
}
