import { HeroSlider, TextBar, TileGrid } from "@/components/Home";

export default function HomePage() {
  return (
    <div className="space-y-0">
      <HeroSlider />
      <TextBar />
      <TileGrid />
    </div>
  );
}
