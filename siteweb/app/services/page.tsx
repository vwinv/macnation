import type { Metadata } from "next";
import PrestationsPage from "@/components/services/PrestationsPage";

export const metadata: Metadata = {
  title: "Prestations",
};

export const dynamic = "force-static";

export default function ServicesPage() {
  return <PrestationsPage />;
}
