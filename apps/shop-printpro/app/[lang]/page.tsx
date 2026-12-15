import { B2BBanner, FollowBlock, HeroSlider, TextBar, TileGrid } from "@/components/Home";
import { RecentlyViewed } from "@/components/ProductCard";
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
      <RecentlyViewed />
      <B2BBanner />
      <FollowBlock instagram={site.settings.instagram} tiktok={site.settings.tiktok} />
    </div>
  );
}
