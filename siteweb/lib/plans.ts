export type PublicPlan = {
  id: string;
  name: string;
  price: number;
  period: string;
  featured: boolean;
  perks: string[];
  visits: number;
  boutiquePercent: number;
};

function apiOrigin() {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3001")
    .replace(/\/$/, "")
    .replace("://localhost", "://127.0.0.1");
}

export async function fetchPublicPlans(): Promise<PublicPlan[]> {
  try {
    const res = await fetch(`${apiOrigin()}/api/catalog/plans`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as PublicPlan[] | { plans?: PublicPlan[] };
    return Array.isArray(json) ? json : json.plans || [];
  } catch {
    return [];
  }
}

const LOCAL_PLANS: PublicPlan[] = [
  {
    id: "essentiel",
    name: "Essentiel",
    price: 15000,
    period: "par mois",
    featured: false,
    perks: ["2 coupes par mois", "Priorité sur les créneaux du soir", "10% sur la boutique"],
    visits: 2,
    boutiquePercent: 10,
  },
  {
    id: "club",
    name: "Club",
    price: 20000,
    period: "par mois",
    featured: false,
    perks: ["3 coupes par mois", "12% sur la boutique"],
    visits: 3,
    boutiquePercent: 12,
  },
  {
    id: "signature",
    name: "Signature",
    price: 28000,
    period: "par mois",
    featured: true,
    perks: ["4 visites coupe + barbe", "Diagnostic à chaque passage", "15% sur la boutique", "Rappel WhatsApp J-1"],
    visits: 4,
    boutiquePercent: 15,
  },
  {
    id: "nation",
    name: "Nation",
    price: 45000,
    period: "par mois",
    featured: false,
    perks: [
      "4 visites coupe + barbe + soin",
      "Barber attitré selon disponibilités",
      "20% sur la boutique",
      "Invité : 1 coupe offerte par trimestre",
    ],
    visits: 4,
    boutiquePercent: 20,
  },
];

function localPlan(id: string) {
  return LOCAL_PLANS.find((plan) => plan.id === id) ?? null;
}

export async function fetchPublicPlan(id: string) {
  try {
    const res = await fetch(`${apiOrigin()}/api/catalog/plans/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return (await res.json()) as PublicPlan;
  } catch {
    /* local fallback */
  }
  return localPlan(id);
}
