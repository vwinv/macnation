import { Suspense } from "react";
import ComptePage from "@/components/compte/ComptePage";

export default function Compte() {
  return (
    <Suspense fallback={<main className="mn-page" style={{ paddingTop: 76, minHeight: "70dvh" }} />}>
      <ComptePage />
    </Suspense>
  );
}
