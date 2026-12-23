import CatalogImage from "@/components/CatalogImage";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { people } from "@/lib/assets";

export default function OfferStrip({
  boutiqueTitle = "Boutique capillaire",
  boutiqueText = "Payer par Wave, Orange Money ou Free. Retrait au salon Nord Foire.",
  boutiqueCta = "Payer un produit",
  plansTitle = "Abonnements",
  plansText = "Payer l'abonnement en ligne. Wave, Orange Money ou Free Money.",
  plansCta = "Payer un abonnement",
  boutiqueImage = people.boutique,
  plansImage = people.waiting,
}: {
  boutiqueTitle?: string;
  boutiqueText?: string;
  boutiqueCta?: string;
  plansTitle?: string;
  plansText?: string;
  plansCta?: string;
  boutiqueImage?: string;
  plansImage?: string;
}) {
  const cards = [
    {
      href: "/boutique",
      image: boutiqueImage,
      alt: "Boutique capillaire MAC NATION",
      kicker: "BOUTIQUE",
      title: boutiqueTitle,
      text: boutiqueText,
      cta: boutiqueCta,
    },
    {
      href: "/abonnements",
      image: plansImage,
      alt: "Abonnements MAC NATION",
      kicker: "MEMBRE",
      title: plansTitle,
      text: plansText,
      cta: plansCta,
    },
  ];

  return (
    <section className="w-full px-6 py-8 sm:px-10 sm:py-12">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-5 lg:grid-cols-2">
        {cards.map((card, i) => (
          <Reveal key={card.href} delay={i * 0.1}>
            <Link href={card.href} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.6rem]">
                <CatalogImage
                  src={card.image}
                  alt={card.alt}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  sizes="50vw"
                />
              </div>
              <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-gray-400">{card.kicker}</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{card.title}</h2>
              <p className="mt-2 max-w-[42ch] text-sm text-gray-400">{card.text}</p>
              <span className="btn-gold mt-5 inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold">
                {card.cta}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
