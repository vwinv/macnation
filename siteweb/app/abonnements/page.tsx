import type { Metadata } from "next";
import AbonnementsPage from "@/components/abonnements/AbonnementsPage";

export const metadata: Metadata = {
  title: "Abonnements",
};

export const dynamic = "force-static";

export default function Abonnements() {
  return <AbonnementsPage />;
}
