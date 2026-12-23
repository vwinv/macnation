import type { Metadata } from "next";
import PanierPage from "@/components/panier/PanierPage";

export const metadata: Metadata = {
  title: "Panier",
};

export default function Panier() {
  return <PanierPage />;
}
