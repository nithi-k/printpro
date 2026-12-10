import { B2BBanner, HeroSlider, TextBar, TileGrid } from "@/components/Home";

export default function HomePage() {
  return (
    <div className="space-y-0">
      <HeroSlider />
      <TextBar />
      <TileGrid />
      <B2BBanner />
    </div>
  );
}
