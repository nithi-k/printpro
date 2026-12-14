import { B2BBanner, HeroSlider, TextBar, TileGrid } from "@/components/Home";
import { getSite } from "@/lib/commerce";
import type { Locale } from "@/lib/i18n";

export default async function HomePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const site = await getSite((await params).lang);
  const logo = site.settings.collection_logo;
  return (
    <div>
      <HeroSlider slides={site.slides} logo={logo} />
      <TextBar text={site.settings.marquee} />
      <TileGrid tiles={site.tiles} logo={logo} />
      <B2BBanner />
    </div>
  );
}
