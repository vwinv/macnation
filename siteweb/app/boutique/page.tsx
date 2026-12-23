import type { Metadata } from "next";
import BoutiquePage from "@/components/boutique/BoutiquePage";

export const metadata: Metadata = {
  title: "Boutique",
};

export const dynamic = "force-static";

export default function Boutique() {
  return <BoutiquePage />;
}
