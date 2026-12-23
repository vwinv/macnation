"use client";

import type { CSSProperties, MouseEvent } from "react";
import Image from "next/image";

const GOLD =
  "linear-gradient(135deg, #F6DE8D 0%, #DDB33A 24%, #C4961C 42%, #F0CF66 58%, #D6AB2B 76%, #B98A14 100%)";

export const MEMBERSHIP_PLANS = [
  {
    id: "essentiel",
    t: "Essentiel",
    f: 15000,
    perks: ["2 coupes par mois", "Priorité sur les créneaux du soir", "10% sur la boutique"],
    bg: "linear-gradient(180deg, #111111 0%, #0B0B0B 100%)",
    wm: 0.04,
    shine: "rgba(255,255,255,.12)",
    fg: "#FFFFFF",
    bd: "#D6AB2B",
    hl: "#F0D277",
    edge: "#B98A14",
    ac: "#D6AB2B",
    ti: "#FFFFFF",
    stripe: GOLD,
    darkLogo: false,
  },
  {
    id: "club",
    t: "Club",
    f: 20000,
    perks: ["3 coupes par mois", "12% sur la boutique"],
    bg: "linear-gradient(145deg, #3A3A3A 0%, #151515 34%, #2B2B2B 56%, #0E0E0E 100%)",
    wm: 0.05,
    shine: "rgba(255,255,255,.2)",
    fg: "#FFFFFF",
    bd: "#D6AB2B",
    hl: "#F0D277",
    edge: "#B98A14",
    ac: "#D6AB2B",
    ti: "#FFFFFF",
    stripe: GOLD,
    darkLogo: false,
  },
  {
    id: "signature",
    t: "Signature",
    tag: "Le plus choisi",
    f: 28000,
    perks: ["4 visites coupe + barbe", "Diagnostic à chaque passage", "15% sur la boutique", "Rappel WhatsApp J-1"],
    bg: "linear-gradient(212deg, #B98A14 0%, #F6DE8D 16%, #DDB33A 32%, #C4961C 46%, #F3D67A 62%, #D6AB2B 80%, #B98A14 100%)",
    fg: "#0B0B0B",
    bd: "#F0D277",
    hl: "#FFF0BE",
    edge: "#97720F",
    ac: "#0B0B0B",
    ti: "#0B0B0B",
    wm: 0.06,
    stripe: "#0B0B0B",
    shine: "rgba(255,250,225,.7)",
    darkLogo: true,
  },
  {
    id: "nation",
    t: "Nation",
    f: 45000,
    perks: [
      "4 visites coupe + barbe + soin",
      "Barber attitré selon disponibilités",
      "20% sur la boutique",
      "Invité : 1 coupe offerte par trimestre",
    ],
    bg: "linear-gradient(212deg, #C4961C 0%, #F0CF66 12%, #C4961C 23%, #5E4710 36%, #14120D 50%, #0B0B0B 100%)",
    fg: "#FFFFFF",
    bd: "#D6AB2B",
    hl: "#8A6F22",
    edge: "#D6AB2B",
    ac: "#D6AB2B",
    ti: "#E3BC49",
    wm: 0.05,
    stripe: GOLD,
    shine: "rgba(255,255,255,.24)",
    darkLogo: false,
  },
] as const;

export type MembershipPlan = (typeof MEMBERSHIP_PLANS)[number];

const BASE_ON = [5, 3, -3, -5];
const BASE_OFF = [20, 11, -11, -20];
const EDGES = Array.from({ length: 17 }, (_, i) => i - 8);

export function membershipMoney(v: number) {
  return `${String(v).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0F`;
}

function tilt(e: MouseEvent<HTMLButtonElement>) {
  const b = e.currentTarget;
  const r = b.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  const p = b.parentElement?.style;
  if (!p) return;
  p.setProperty("--ry", ((x - 0.5) * 26).toFixed(1));
  p.setProperty("--rx", ((0.5 - y) * 18).toFixed(1));
  p.setProperty("--mx", `${(x * 100).toFixed(0)}%`);
  p.setProperty("--my", `${(y * 100).toFixed(0)}%`);
}

function untilt(e: MouseEvent<HTMLButtonElement>) {
  const p = e.currentTarget.parentElement?.style;
  if (!p) return;
  ["--rx", "--ry", "--mx", "--my"].forEach((k) => p.removeProperty(k));
}

function CardLogo({ dark, className, style }: { dark: boolean; className?: string; style?: CSSProperties }) {
  return (
    <Image
      src="/logo.png?v=gold"
      alt=""
      width={236}
      height={111}
      unoptimized
      className={`object-contain ${dark ? "brightness-0" : "brightness-0 invert"} ${className ?? ""}`}
      style={style}
    />
  );
}

export default function MembershipDeck({
  selected,
  flipped,
  onSelect,
  onToggleFlip,
}: {
  selected: string;
  flipped: boolean;
  onSelect: (id: string) => void;
  onToggleFlip: () => void;
}) {
  return (
    <div className="mn-cards">
      {MEMBERSHIP_PLANS.map((c, i) => {
        const on = c.id === selected;
        const flip = on && flipped;
        const tag = on ? "Votre carte" : "tag" in c ? c.tag : "";
        const showTag = Boolean(tag);
        const base = (on ? BASE_ON : BASE_OFF)[i] + (flip ? 180 : 0);
        const price = membershipMoney(c.f);
        const logoFilter = c.darkLogo ? "brightness(0)" : "brightness(0) invert(1)";
        const pick = () => (on ? onToggleFlip() : onSelect(c.id));

        return (
          <div key={c.id} className="flex min-w-0 flex-col" style={{ gap: 56 }}>
            <div className="mn-tilt relative" style={{ perspective: 1500, height: 510 }}>
              <div
                aria-hidden
                className="pointer-events-none absolute"
                style={{
                  left: "9%",
                  right: "9%",
                  bottom: -32,
                  height: 32,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,.4)",
                  filter: "blur(17px)",
                }}
              />
              <div className={on ? "mn-flotte" : undefined} style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
                <div
                  className="mn-c3d"
                  style={{
                    position: "absolute",
                    inset: 0,
                    transformStyle: "preserve-3d",
                    transform: `translateY(${on ? "-12px" : "0px"}) scale(${on ? 1.03 : 0.97}) rotateX(calc((var(--rx, 0) + 4) * 1deg)) rotateY(calc((var(--ry, 0) + ${base}) * 1deg))`,
                  }}
                >
                  {EDGES.map((z) => (
                    <span
                      key={z}
                      aria-hidden
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 44,
                        background: c.edge,
                        transform: `translateZ(${z}px)`,
                      }}
                    />
                  ))}

                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      boxSizing: "border-box",
                      borderRadius: 44,
                      overflow: "hidden",
                      background: c.bg,
                      color: c.fg,
                      boxShadow: `inset 0 0 0 2px ${c.bd}, inset 0 2px 1px ${c.hl}`,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(9px)",
                      padding: "30px 26px 28px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <img
                      src="/logo.png?v=gold"
                      alt=""
                      aria-hidden
                      style={{
                        position: "absolute",
                        right: -150,
                        bottom: -14,
                        width: 430,
                        maxWidth: "none",
                        height: "auto",
                        opacity: c.wm,
                        filter: logoFilter,
                        transform: "rotate(-18deg)",
                      }}
                    />
                    <span
                      aria-hidden
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: `radial-gradient(circle at var(--mx, 22%) var(--my, 4%), ${c.shine} 0%, rgba(255,255,255,0) 56%)`,
                      }}
                    />
                    <div className="relative flex min-h-10 items-center justify-between">
                      <CardLogo dark={c.darkLogo} className="h-10 w-[82px]" />
                      <span
                        style={{
                          padding: showTag ? "6px 12px" : 0,
                          borderRadius: 20,
                          background: showTag ? (i < 2 ? "#D6AB2B" : "#0B0B0B") : "transparent",
                          color: i < 2 ? "#0B0B0B" : "#FFFFFF",
                          fontSize: 13,
                          lineHeight: "18px",
                          fontWeight: 500,
                        }}
                      >
                        {tag}
                      </span>
                    </div>
                    <div className="relative flex flex-col" style={{ gap: 6 }}>
                      <h3 className="mn-display m-0" style={{ fontSize: 36, lineHeight: 1.05, color: c.ti }}>
                        {c.t}
                      </h3>
                      <div className="text-[34px] font-semibold leading-[1.15]">{price}</div>
                      <div className="text-[14px] leading-5">par mois</div>
                    </div>
                    <div className="relative flex min-h-[168px] flex-col text-[14px] leading-5" style={{ gap: 12 }}>
                      {c.perks.map((perk) => (
                        <span key={perk} className="flex gap-2.5">
                          <svg
                            aria-hidden
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mt-px shrink-0"
                            style={{ color: c.ac }}
                          >
                            <path d="M4.5 12.5l5 5L19.5 7" />
                          </svg>
                          <span>{perk}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      inset: 0,
                      boxSizing: "border-box",
                      borderRadius: 44,
                      overflow: "hidden",
                      background: c.bg,
                      color: c.fg,
                      boxShadow: `inset 0 0 0 2px ${c.bd}, inset 0 2px 1px ${c.hl}`,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg) translateZ(9px)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: `radial-gradient(circle at var(--mx, 22%) var(--my, 4%), ${c.shine} 0%, rgba(255,255,255,0) 56%)`,
                      }}
                    />
                    <span
                      style={{
                        position: "relative",
                        display: "block",
                        height: 62,
                        marginTop: 56,
                        background: c.stripe,
                      }}
                    />
                    <img
                      src="/logo.png?v=gold"
                      alt=""
                      style={{
                        position: "relative",
                        alignSelf: "center",
                        width: "74%",
                        objectFit: "contain",
                        filter: logoFilter,
                      }}
                    />
                    <span className="relative px-[30px] pb-[34px] text-[14px] leading-[22px]">
                      Nord Foire, en face du service d’hygiène
                      <br />
                      +221 77 000 00 00
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={pick}
                onMouseMove={tilt}
                onMouseLeave={untilt}
                aria-pressed={on}
                aria-label={`Carte ${c.t}, ${price} par mois`}
                className="absolute cursor-pointer border-0 bg-transparent"
                style={{ inset: "-10px 0 0", borderRadius: 44 }}
              />
            </div>
            <button
              type="button"
              className="mn-b cursor-pointer font-medium"
              onClick={pick}
              style={{
                minHeight: 48,
                borderRadius: 22,
                border: 0,
                boxShadow: on ? "inset 0 0 0 1px var(--ink, #0B0B0B)" : "inset 0 0 0 1px transparent",
                background: on ? "transparent" : "var(--pri, #0B0B0B)",
                color: on ? "var(--ink, #0B0B0B)" : "var(--prifg, #FFFFFF)",
                fontFamily: "inherit",
                fontSize: 15,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              {on ? (flipped ? "Voir le recto" : "Retourner la carte") : `Choisir ${c.t}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
