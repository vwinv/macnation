import Link from "next/link";
import ReserveLink from "@/components/ReserveLink";
import { salonInfo } from "@/lib/assets";

const MAPS_SEARCH = "https://www.google.com/maps/search/?api=1&query=Nord+Foire+Dakar";
const MAPS_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(salonInfo.mapsQuery)}&z=16&output=embed`;

export default function VisitSalon({
  address = "Nord Foire, en face du service d’hygiène",
  city = "Dakar",
  country = "Sénégal",
  hours = "Lun–Sam 10h–21h · Dim 12h–20h",
  phone = "+221 77 000 00 00",
  cta = "Réserver",
}: {
  address?: string;
  city?: string;
  country?: string;
  hours?: string;
  phone?: string;
  cta?: string;
}) {
  const tel = phone.replace(/\s/g, "");
  const hourLines = hours.split(/\s*·\s*/);
  return (
    <section aria-label="Passez nous voir" style={{ background: "#FFFFFF", color: "#0B0B0B" }}>
      <div
        className="mx-auto box-border w-full max-w-[1440px]"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingTop: "clamp(40px, 4.6vw, 66px)",
          paddingBottom: "clamp(40px, 4.6vw, 66px)",
        }}
      >
        <div className="flex flex-wrap items-stretch" style={{ gap: "clamp(32px, 4vw, 64px)" }}>
          <div className="flex min-w-0 flex-[1_1_340px] flex-col justify-between" style={{ gap: 32 }}>
            <h2
              className="m-0 text-balance font-extrabold leading-none tracking-[-0.03em]"
              style={{ fontSize: "clamp(30px, 3.7vw, 54px)" }}
            >
              Passez
              <br />
              nous voir.
            </h2>
            <div className="text-[18px] leading-[30px]">
              {address}
              <br />
              {city}, {country}
              <br />
              <br />
              {hourLines.map((line) => (
                <span key={line}>
                  {line}
                  <br />
                </span>
              ))}
              <a href={`tel:${tel}`} className="text-inherit underline-offset-2 hover:underline">
                {phone}
              </a>
            </div>
            <div className="flex flex-wrap" style={{ gap: 12 }}>
              <ReserveLink className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] bg-[#0B0B0B] px-[26px] text-[16px] font-medium leading-[1.2] text-white transition-[filter] hover:brightness-110 active:scale-[0.98]">
                {cta}
              </ReserveLink>
              <Link
                href={MAPS_SEARCH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] border border-[#0B0B0B] bg-transparent px-[26px] text-[16px] font-medium leading-[1.2] text-[#0B0B0B] transition-[filter] hover:brightness-110 active:scale-[0.98]"
              >
                Ouvrir dans Google Maps
              </Link>
            </div>
          </div>
          <div
            className="min-w-0 overflow-hidden"
            style={{
              flex: "999 1 560px",
              width: "100%",
              height: "clamp(300px, 36vw, 520px)",
              borderRadius: 34,
            }}
          >
            <iframe
              title="Plan du quartier Nord Foire à Dakar"
              src={MAPS_EMBED}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
