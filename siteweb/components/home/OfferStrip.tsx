import CatalogImage from "@/components/CatalogImage";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/motion/Magnetic";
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
      title: boutiqueTitle,
      text: boutiqueText,
      cta: boutiqueCta,
    },
    {
      href: "/abonnements",
      image: plansImage,
      alt: "Abonnements MAC NATION",
      title: plansTitle,
      text: plansText,
      cta: plansCta,
    },
  ];

  return (
    <section className="w-full px-4 py-10 sm:px-8">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 lg:grid-cols-2">
        {cards.map((card, i) => (
          <Reveal key={card.href} delay={i * 0.1} preset="clip">
            <Magnetic strength={10}>
              <Link href={card.href} className="group relative block min-h-[340px] overflow-hidden rounded-2xl">
                <CatalogImage
                  src={card.image}
                  alt={card.alt}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                  sizes="50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent transition-opacity duration-500 group-hover:from-black group-hover:via-black/60" />
                <div className="absolute right-0 bottom-0 left-0 translate-y-1 p-8 transition-transform duration-500 group-hover:translate-y-0">
                  <h2 className="font-bebas text-5xl text-white">{card.title}</h2>
                  <p className="mt-2 max-w-[42ch] text-sm text-white/80">{card.text}</p>
                  <span className="btn-gold bbx-shine-sweep mt-5 inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium">
                    {card.cta}
                  </span>
                </div>
              </Link>
            </Magnetic>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
