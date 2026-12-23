import CatalogImage from "@/components/CatalogImage";
import { people } from "@/lib/assets";

const BEATS = [
  {
    year: "2025",
    title: "L’idée",
    text: "MAC NATION naît à Dakar d’une envie simple : un salon où la coupe, la barbe et les produits vivent sous le même toit, sans distinction de texture.",
  },
  {
    year: "2026",
    title: "Nord Foire",
    text: "Ouverture du premier salon, en face du service d’hygiène. Un lieu unique, pensé comme un second espace de vie pour l’homme dakarois.",
  },
] as const;

export default function NotreHistoire({
  title = "Notre histoire.",
  image = people.reception,
  beats,
}: {
  title?: string;
  image?: string;
  beats?: { year: string; title: string; body: string }[];
}) {
  const timeline = beats?.length
    ? beats.map((item) => ({ year: item.year, title: item.title, text: item.body }))
    : BEATS;
  return (
    <section aria-label="Notre histoire">
      <div
        className="box-border"
        style={{
          background: "#E8E8E8",
          color: "#0B0B0B",
          borderRadius: "clamp(28px, 3.2vw, 46px)",
          width: "calc(min(100%, 1440px) - 2 * clamp(8px, calc(10vw - 44px), 100px))",
          margin: "12px auto",
        }}
      >
        <div
          className="mx-auto box-border flex w-full max-w-[1440px] flex-wrap items-center"
          style={{
            paddingLeft: "clamp(20px, 2.8vw, 40px)",
            paddingRight: "clamp(20px, 2.8vw, 40px)",
            paddingTop: "clamp(40px, 4.6vw, 66px)",
            paddingBottom: "clamp(40px, 4.6vw, 66px)",
            gap: "clamp(40px, 6vw, 96px)",
          }}
        >
          <div
            className="mn-hist-frame relative min-w-0"
            style={{
              flex: "1 1 320px",
              maxWidth: 500,
              width: "100%",
              aspectRatio: "4 / 5",
              borderRadius: 34,
              overflow: "hidden",
            }}
          >
            <CatalogImage
              src={image}
              alt="L’accueil du salon MAC NATION"
              sizes="(min-width: 900px) 32vw, 90vw"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-[999_1_460px] flex-col" style={{ gap: 44 }}>
            <h2
              className="m-0 text-balance font-extrabold leading-none tracking-[-0.03em]"
              style={{ fontSize: "clamp(30px, 3.7vw, 54px)" }}
            >
              {title}
            </h2>
            {timeline.map((beat) => (
              <div key={beat.year} className="flex flex-wrap" style={{ gap: "8px 32px" }}>
                <div
                  className="font-extrabold leading-none"
                  style={{ fontSize: "clamp(28px, 2.9vw, 42px)", minWidth: 150 }}
                >
                  {beat.year}
                </div>
                <div className="min-w-0 flex-[1_1_300px]">
                  <h3 className="mb-1.5 mt-0 text-[22px] font-semibold leading-[30px]">{beat.title}</h3>
                  <p className="m-0 max-w-[480px] text-[16px] leading-[26px] text-[#565656]">{beat.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
