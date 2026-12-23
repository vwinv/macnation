import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compte",
  robots: { index: false, follow: false },
};

export default function CompteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
