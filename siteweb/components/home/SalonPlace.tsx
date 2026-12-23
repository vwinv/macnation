import CatalogImage from "@/components/CatalogImage";
import SalonGallery from "@/components/home/SalonGallery";
import Link from "next/link";
import { ArrowSquareOut, Clock, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import { salonInfo } from "@/lib/assets";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/motion/Magnetic";
import SplitWords from "@/components/motion/SplitWords";

function mapsUrls(query: string) {
  const q = encodeURIComponent(query);
  return {
    open: `https://www.google.com/maps/search/?api=1&query=${q}`,
    embed: `https://maps.google.com/maps?q=${q}&z=16&output=embed`,
  };
}

export default function SalonPlace({
  kicker = DEFAULT_SITE_CONTENT.salonKicker,
  title = DEFAULT_SITE_CONTENT.salonTitle,
  subtitle = DEFAULT_SITE_CONTENT.salonSubtitle,
  text = DEFAULT_SITE_CONTENT.salonText,
  cta = DEFAULT_SITE_CONTENT.salonCta,
  galleryTitle = DEFAULT_SITE_CONTENT.salonGalleryTitle,
  address = salonInfo.address,
  city = salonInfo.city,
  country = salonInfo.country,
  hours = salonInfo.hours,
  phone = DEFAULT_SITE_CONTENT.salonPhone,
  banner = DEFAULT_SITE_CONTENT.images.salonBanner,
  gallery = DEFAULT_SITE_CONTENT.images.salonGallery,
}: {
  kicker?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  cta?: string;
  galleryTitle?: string;
  address?: string;
  city?: string;
  country?: string;
  hours?: string;
  phone?: string;
  banner?: string;
  gallery?: readonly string[] | string[];
}) {
  const maps = mapsUrls(`${address}, ${city}, ${country}`);

  return (
    <section id="salon" className="w-full scroll-mt-28 px-6 pb-6 sm:px-10">
      <div className="mx-auto max-w-[1100px]">
        <header className="mx-auto mb-12 max-w-[40rem] text-center">
          <Reveal>
            <p className="text-[11px] font-medium tracking-[0.32em] text-[#e0b12c]">{kicker}</p>
          </Reveal>
          <SplitWords as="h2" text={title} delay={0.08} className="title1 mt-4 text-4xl sm:text-5xl md:text-[3.5rem]" />
          <Reveal delay={0.16}>
            <p className="mt-4 text-sm leading-relaxed text-gray-400 md:text-base">{subtitle}</p>
          </Reveal>
        </header>

        <Reveal preset="clip">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.6rem] sm:aspect-[16/8] sm:rounded-[2rem]">
            <CatalogImage src={banner} alt={title} sizes="100vw" />
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-[1.4fr_0.8fr]">
          <Reveal>
            <p className="max-w-[65ch] text-sm leading-relaxed text-gray-400 md:text-base">{text}</p>
            <Magnetic className="mt-8 inline-flex">
              <Link
                href="/rendez-vous"
                className="btn-gold inline-flex h-12 cursor-pointer items-center rounded-full px-8 text-sm font-semibold transition-all"
              >
                {cta}
              </Link>
            </Magnetic>
          </Reveal>
          <Reveal delay={0.1} preset="right">
            <aside className="rounded-[1.6rem] bg-black p-7 text-white">
              <p className="flex items-start gap-3 text-sm text-white/80">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#e0b12c]" />
                <span>
                  {address}
                  <br />
                  {city}, {country}
                </span>
              </p>
              <p className="mt-5 flex items-start gap-3 text-sm text-white/60">
                <Clock size={18} className="mt-0.5 shrink-0 text-[#e0b12c]" />
                {hours}
              </p>
              {phone ? (
                <p className="mt-5 flex items-start gap-3 text-sm text-white/80">
                  <Phone size={18} className="mt-0.5 shrink-0 text-[#e0b12c]" />
                  <a className="hover:text-[#e0b12c]" href={`tel:${phone.replace(/\s/g, "")}`}>
                    {phone}
                  </a>
                </p>
              ) : null}
            </aside>
          </Reveal>
        </div>

        <Reveal preset="scale">
          <div className="overflow-hidden rounded-[1.6rem] bg-black">
            <iframe
              title={`Carte ${title}`}
              src={maps.embed}
              className="h-72 w-full border-0 sm:h-96"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
              <p className="text-sm text-white">
                {address}, {city}
              </p>
              <a
                href={maps.open}
                target="_blank"
                rel="noreferrer"
                className="btn-gold inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold"
              >
                Ouvrir dans Google Maps
                <ArrowSquareOut size={16} />
              </a>
            </div>
          </div>
        </Reveal>

        <div className="pb-10 pt-16">
          <Reveal>
            <h3 className="title1 text-3xl sm:text-4xl">{galleryTitle}</h3>
          </Reveal>
          <div className="mt-8">
            <SalonGallery images={gallery} />
          </div>
        </div>
      </div>
    </section>
  );
}
