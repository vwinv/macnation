import Hero from "@/components/home/Hero";
import ChooseCut from "@/components/home/ChooseCut";
import Vision from "@/components/home/Vision";
import NationCards from "@/components/home/NationCards";
import EnterSalon from "@/components/home/EnterSalon";
import Takeaway from "@/components/home/Takeaway";
import NotreHistoire from "@/components/home/NotreHistoire";
import VisitSalon from "@/components/home/VisitSalon";
import { getCatalogServices, getSiteContent, type CatalogService } from "@/lib/api";
import { people } from "@/lib/assets";
import { services as fallbackServices } from "@/lib/data";
import { parseFcfa } from "@/lib/money";

export const dynamic = "force-dynamic";

function fallbackCatalog(): CatalogService[] {
  return fallbackServices.map((s) => {
    const quoted = /sur devis/i.test(s.price);
    const from = /à partir|dès/i.test(s.price);
    return {
      id: s.id,
      name: s.name,
      duration: s.duration,
      description: s.description,
      category: "category" in s && typeof s.category === "string" ? s.category : "tag" in s && typeof s.tag === "string" ? s.tag : "",
      image: s.id === "domicile" ? people.domicile : s.image,
      price: quoted ? null : parseFcfa(s.price),
      priceLabel: quoted ? "Sur devis" : from ? s.price.replace(/à partir de/i, "Dès") : null,
    };
  });
}

export default async function HomePage() {
  const [content, catalog] = await Promise.all([getSiteContent(), getCatalogServices().catch(() => [] as CatalogService[])]);
  const services = catalog.length ? catalog : fallbackCatalog();

  return (
    <main className="flex min-h-screen flex-col">
      <Hero
        title={content.heroTitle}
        cta={content.heroCta}
        secondaryCta={content.heroSecondaryCta}
        image={content.images.hero}
        images={[content.images.salonBanner, content.images.brandOffer, content.images.boutique]}
        city={content.salonCity === "Dakar" ? "Nord Foire" : content.salonCity}
      />
      <ChooseCut services={services} />
      <Vision title={content.brandTitle} values={content.brandValues} />
      <NationCards title={content.plansTitle} text={content.plansText} />
      <EnterSalon title={content.salonGalleryTitle} images={content.images.salonGallery} />
      <Takeaway title={content.boutiqueTitle} cta={content.boutiqueCta} />
      <NotreHistoire
        title={content.brandHistoryTitle}
        image={content.images.brandPlace}
        beats={content.brandHistory}
      />
      <VisitSalon
        address={content.salonAddress}
        city={content.salonCity}
        country={content.salonCountry}
        hours={content.salonHours}
        phone={content.salonPhone}
        cta={content.salonCta}
      />
    </main>
  );
}
