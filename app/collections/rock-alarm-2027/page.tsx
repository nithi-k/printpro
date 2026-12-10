import { Suspense } from "react";
import CollectionView from "@/components/CollectionView";

export const metadata = { title: "Rock Alarm 2027 — PrintPro Shop" };

export default function Page() {
  return (
    <Suspense>
      <CollectionView />
    </Suspense>
  );
}
