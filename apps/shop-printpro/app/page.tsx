import { B2BBanner, HeroSlider, TextBar, TileGrid } from "@/components/Home";
import { getSite } from "@/lib/commerce";

export default async function HomePage() {
  const site = await getSite();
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
