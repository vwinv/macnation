import CatalogImage from "@/components/CatalogImage";
import NumberedList from "@/components/NumberedList";
import Reveal from "@/components/Reveal";
import HoverZoom from "@/components/motion/HoverZoom";
import SplitWords from "@/components/motion/SplitWords";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";

const GESTES = [
  { n: "01", title: "Coupe", body: "Fades, textures, tous types de cheveux.", href: "/services" },
  { n: "02", title: "Barbe", body: "Taille, contour, le même geste.", href: "/services" },
  { n: "03", title: "Boutique capillaire", body: "Les produits, au salon Nord Foire.", href: "/boutique" },
];

export default function BrandStory({
  mosaic = DEFAULT_SITE_CONTENT.images.brandMosaic.map((src, i) => ({
    src,
    alt: ["Accueil MAC NATION", "Postes de coupe", "Clients en attente", "Boutique et accueil"][i] || "MAC NATION",
  })),
  placeImage = DEFAULT_SITE_CONTENT.images.brandPlace,
  offerImage = DEFAULT_SITE_CONTENT.images.brandOffer,
  kicker = DEFAULT_SITE_CONTENT.brandKicker,
  title = DEFAULT_SITE_CONTENT.brandTitle,
  highlight = DEFAULT_SITE_CONTENT.brandHighlight,
  text = DEFAULT_SITE_CONTENT.brandText,
  values = DEFAULT_SITE_CONTENT.brandValues,
  valuesTitle = DEFAULT_SITE_CONTENT.brandValuesTitle,
  valuesText = DEFAULT_SITE_CONTENT.brandValuesText,
  placeTitle = DEFAULT_SITE_CONTENT.brandPlaceTitle,
  placeText = DEFAULT_SITE_CONTENT.brandPlaceText,
  offerTitle = DEFAULT_SITE_CONTENT.brandOfferTitle,
  offerText = DEFAULT_SITE_CONTENT.brandOfferText,
  historyTitle = DEFAULT_SITE_CONTENT.brandHistoryTitle,
  history = DEFAULT_SITE_CONTENT.brandHistory,
}: {
  mosaic?: { src: string; alt: string }[];
  placeImage?: string;
  offerImage?: string;
  kicker?: string;
  title?: string;
  highlight?: string;
  text?: string;
  values?: { title: string; body: string }[];
  valuesTitle?: string;
  valuesText?: string;
  placeTitle?: string;
  placeText?: string;
  offerTitle?: string;
  offerText?: string;
  historyTitle?: string;
  history?: { year: string; title: string; body: string }[];
}) {
  const projectCards = [
    { src: mosaic[0]?.src, label: "SALON · NORD FOIRE", title: mosaic[0]?.alt || "Accueil" },
    { src: mosaic[1]?.src, label: "LE GESTE", title: mosaic[1]?.alt || "Postes de coupe" },
    { src: mosaic[2]?.src, label: "BOUTIQUE", title: mosaic[2]?.alt || "Clients" },
  ].filter((card) => card.src);

  return (
    <section id="marque" className="w-full scroll-mt-28">
      <div className="mx-auto max-w-[1100px] px-6 py-16 sm:px-10 sm:py-24">
        <header className="mx-auto max-w-[40rem] text-center">
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.32em] text-[#e0b12c]">{kicker}</p>
          </Reveal>
          <h2 className="title1 mt-4 text-4xl sm:text-5xl md:text-[3.5rem]">
            <SplitWords as="span" text={title} delay={0.1} />
            {highlight ? (
              <>
                {" "}
                <span className="text-[#e0b12c]">
                  <SplitWords as="span" text={highlight} delay={0.28} />
                </span>
              </>
            ) : null}
          </h2>
          <Reveal delay={0.18}>
            <p className="mx-auto mt-6 max-w-[52ch] text-sm leading-relaxed text-gray-400 md:text-base">{text}</p>
          </Reveal>
        </header>

        <Reveal delay={0.12} className="mt-14 sm:mt-20">
          <p className="text-[11px] font-medium tracking-[0.32em] text-[#e0b12c]">LE GESTE</p>
          <NumberedList items={GESTES} />
        </Reveal>
      </div>

      <section className="mx-auto grid max-w-[1100px] grid-cols-1 gap-5 px-6 pb-10 sm:px-10 md:grid-cols-3">
        {projectCards.map((card, i) => (
          <Reveal key={`${card.src}-${i}`} delay={i * 0.08}>
            <article>
              <HoverZoom delay={i * 0.07} className="relative aspect-[4/5] rounded-[1.5rem]">
                <CatalogImage src={card.src!} alt={card.title} sizes="33vw" />
              </HoverZoom>
              <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-gray-400">{card.label}</p>
              <h3 className="mt-1 text-lg font-extrabold tracking-tight">{card.title}</h3>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-[800px] px-6 py-12 text-center sm:px-10">
        <Reveal>
          <h3 className="title1 text-4xl sm:text-5xl">{valuesTitle}</h3>
          <p className="mt-5 text-sm leading-relaxed text-gray-400">{valuesText}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 pb-8 sm:px-10">
        <NumberedList items={values} />
      </section>

      <section className="mx-auto grid max-w-[1100px] grid-cols-1 gap-6 px-6 py-10 sm:px-10 md:grid-cols-2">
        {[
          { src: placeImage, label: "LE LIEU", title: placeTitle, text: placeText },
          { src: offerImage, label: "L’OFFRE", title: offerTitle, text: offerText },
        ].map((card, i) => (
          <Reveal key={card.title} delay={i * 0.08}>
            <article>
              <HoverZoom delay={i * 0.08} className="relative aspect-[16/10] rounded-[1.5rem]">
                <CatalogImage src={card.src} alt={card.title} sizes="50vw" />
              </HoverZoom>
              <p className="mt-4 text-[11px] font-medium tracking-[0.22em] text-gray-400">{card.label}</p>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight">{card.title}</h3>
              <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-gray-400">{card.text}</p>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-[800px] px-6 py-12 sm:px-10 sm:pb-20">
        <Reveal>
          <h3 className="title1 mb-4 text-center text-4xl sm:text-5xl">{historyTitle}</h3>
        </Reveal>
        <NumberedList
          items={history.map((item) => ({
            n: item.year,
            title: item.title,
            body: item.body,
          }))}
        />
      </section>
    </section>
  );
}
