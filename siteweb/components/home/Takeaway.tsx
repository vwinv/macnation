"use client";

import Link from "next/link";
import CatalogImage from "@/components/CatalogImage";
import { useCart } from "@/components/CartProvider";

const ITEMS = [
  {
    id: "kit",
    t: "Kit Nation",
    p: "Shampoing, pommade et huile barbe. Le trio pour tenir un mois.",
    f: 18000,
    img: "/images/product-kit.png",
    wide: true,
  },
  {
    id: "pommade",
    t: "Pommade Hold",
    p: "Tenue mate, flexible. Pour fades et textures courtes.",
    f: 5000,
    img: "/images/product-pomade.png",
    wide: false,
  },
  {
    id: "huile-barbe",
    t: "Huile barbe",
    p: "Nourrit sans graisser. Parfum discret, pensé pour le climat chaud.",
    f: 6500,
    img: "/images/product-beard-oil.png",
    wide: false,
  },
  {
    id: "shampoing",
    t: "Shampoing daily",
    p: "Lavage fréquent sans assécher.",
    f: 7000,
    img: "/images/product-shampoo.png",
    wide: false,
  },
  {
    id: "spray",
    t: "Spray texture",
    p: "Volume et grip léger. À vaporiser avant de sculpter.",
    f: 4500,
    img: "/images/product-spray.png",
    wide: false,
  },
] as const;

function money(v: number) {
  return `${String(v).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0F`;
}

export default function Takeaway({
  title = "À emporter.",
  cta = "Toute la boutique",
}: {
  title?: string;
  cta?: string;
}) {
  const { add } = useCart();

  return (
    <section aria-label="À emporter" style={{ background: "#FFFFFF", color: "#0B0B0B" }}>
      <div
        className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingTop: "clamp(40px, 4.6vw, 66px)",
          paddingBottom: "clamp(40px, 4.6vw, 66px)",
          gap: 48,
        }}
      >
        <div className="flex flex-wrap items-end justify-between" style={{ gap: 24 }}>
          <h2
            className="m-0 text-balance font-extrabold leading-none tracking-[-0.03em]"
            style={{ fontSize: "clamp(30px, 3.7vw, 54px)" }}
          >
            {title}
          </h2>
          <Link
            href="/boutique"
            className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] border border-[#0B0B0B] bg-transparent px-[26px] text-[16px] font-medium leading-[1.2] text-[#0B0B0B] transition-[filter] hover:brightness-110 active:scale-[0.98]"
          >
            {cta}
          </Link>
        </div>

        <div className="mn-shop">
          {ITEMS.map((item) => {
            const wide = item.wide;
            return (
              <article
                key={item.id}
                className={`flex min-w-0 flex-col overflow-hidden ${wide ? "mn-wide" : ""}`}
                style={{
                  borderRadius: 34,
                  background: wide ? "#0B0B0B" : "#F1F1F1",
                  color: wide ? "#FFFFFF" : "#0B0B0B",
                }}
              >
                <Link
                  href={`/boutique/${item.id}`}
                  aria-label={`Voir ${item.t}`}
                  className="mn-ph block shrink-0 overflow-hidden bg-[#0B0B0B]"
                >
                  <span className="relative block aspect-square w-full">
                    <CatalogImage src={item.img} alt={item.t} sizes="(min-width: 1000px) 40vw, 90vw" className="object-cover" />
                  </span>
                </Link>
                <div
                  className="box-border flex flex-1 flex-col justify-between"
                  style={{ padding: 22, gap: 20 }}
                >
                  <div className="flex flex-col" style={{ gap: 6 }}>
                    <h3
                      className="m-0 font-extrabold leading-[1.1]"
                      style={{ fontSize: wide ? "clamp(28px, 2.9vw, 42px)" : 22 }}
                    >
                      {item.t}
                    </h3>
                    <p
                      className="m-0 text-[15px] leading-[23px]"
                      style={{ color: wide ? "#DADAD8" : "#565656" }}
                    >
                      {item.p}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between" style={{ gap: 12 }}>
                    <span className="whitespace-nowrap text-[20px] font-semibold">{money(item.f)}</span>
                    <button
                      type="button"
                      onClick={() => add({ id: item.id, name: item.t, price: item.f, image: item.img })}
                      aria-label={`Ajouter ${item.t} au panier`}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center px-[18px] text-[14px] font-medium leading-[1.2] transition-[filter] hover:brightness-110 active:scale-[0.98]"
                      style={{
                        borderRadius: 22,
                        border: 0,
                        background: wide ? "#FFFFFF" : "#0B0B0B",
                        color: wide ? "#0B0B0B" : "#FFFFFF",
                      }}
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
