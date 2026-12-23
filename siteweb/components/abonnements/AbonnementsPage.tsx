"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import MembershipDeck, { MEMBERSHIP_PLANS, membershipMoney } from "@/components/membership/MembershipDeck";
import { people, photos } from "@/lib/assets";

const PAYS = ["Wave", "Orange Money", "Free Money"] as const;

const SHOTS = [
  { src: people.waiting, alt: "Deux clients en attente" },
  { src: photos.stations, alt: "Les postes de coiffage" },
  { src: people.cut, alt: "Coupe en cours" },
] as const;

const pagePad = {
  paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
  paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
} as const;

export default function AbonnementsPage() {
  const { dark } = useTheme();
  const [selected, setSelected] = useState("signature");
  const [flipped, setFlipped] = useState(false);
  const [pay, setPay] = useState(0);
  const current = MEMBERSHIP_PLANS.find((p) => p.id === selected) ?? MEMBERSHIP_PLANS[2];
  const price = membershipMoney(current.f);

  return (
    <main className="mn-page" data-theme={dark ? "nuit" : "jour"} style={{ paddingTop: 76, background: "var(--stage)" }}>
      <section
        className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
        style={{ ...pagePad, paddingTop: "clamp(48px, 6vw, 88px)", paddingBottom: 48, gap: 40 }}
      >
        <div className="flex flex-wrap items-end justify-between" style={{ gap: "24px 40px" }}>
          <h1
            className="mn-display m-0 text-balance"
            style={{ fontSize: "clamp(36px, 5vw, 72px)", lineHeight: 1, color: "var(--ink)" }}
          >
            Abonnements
          </h1>
          <p className="m-0 max-w-[340px]" style={{ fontSize: 17, lineHeight: "28px", color: "var(--soft)" }}>
            Payez en ligne par Wave, Orange Money ou Free Money. Valable uniquement à Nord Foire.
          </p>
        </div>
      </section>

      <section
        className="mx-auto box-border w-full max-w-[1440px]"
        style={{ ...pagePad, paddingTop: 16, paddingBottom: 64 }}
      >
        <MembershipDeck
          selected={selected}
          flipped={flipped}
          onSelect={(id) => {
            setSelected(id);
            setFlipped(false);
          }}
          onToggleFlip={() => setFlipped((v) => !v)}
        />
      </section>

      <section
        style={{
          background: "#0B0B0B",
          color: "#FFFFFF",
          borderRadius: "clamp(28px, 3.2vw, 46px)",
          boxSizing: "border-box",
          width: "calc(min(100%, 1440px) - 2 * clamp(20px, calc(14vw - 62px), 140px))",
          margin: "0 auto",
        }}
      >
        <div className="box-border w-full" style={{ padding: "clamp(28px, 3vw, 44px) clamp(20px, 2.8vw, 40px)" }}>
          <div className="flex flex-wrap items-center justify-between" style={{ gap: "28px 48px" }}>
            <div>
              <h2
                className="mn-display m-0 text-balance"
                style={{ fontSize: "clamp(28px, 2.5vw, 36px)", lineHeight: 1, color: "#FFFFFF" }}
              >
                {current.t}, {price} par mois
              </h2>
              <p className="mb-0 mt-[10px] max-w-[560px]" style={{ fontSize: 15, lineHeight: "24px" }}>
                L’abonnement démarre dès le paiement. Les visites non utilisées ne se reportent pas au mois suivant.
              </p>
            </div>
            <div className="flex min-w-0 flex-col" style={{ flex: "0 1 400px", gap: 12 }}>
              <div role="group" aria-label="Moyen de paiement" className="flex flex-wrap" style={{ gap: 8 }}>
                {PAYS.map((label, i) => {
                  const on = i === pay;
                  return (
                    <button
                      key={label}
                      type="button"
                      className="mn-b"
                      aria-pressed={on}
                      onClick={() => setPay(i)}
                      style={{
                        flex: "1 1 100px",
                        minHeight: 48,
                        padding: "0 10px",
                        borderRadius: 22,
                        border: `2px solid ${on ? "#FFFFFF" : "#3A3A3A"}`,
                        background: "#0B0B0B",
                        color: "#FFFFFF",
                        fontFamily: "inherit",
                        fontSize: 14,
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <Link
                href={`/abonnements/payer/${current.id}`}
                className="mn-gold-cta mn-b inline-flex w-full items-center justify-center"
                style={{
                  minHeight: 52,
                  padding: "0 26px",
                  borderRadius: 22,
                  border: 0,
                  boxShadow: "inset 0 1px 0 rgba(255,246,214,.75)",
                  fontFamily: "inherit",
                  fontSize: 16,
                  fontWeight: 500,
                  lineHeight: 1.2,
                  textDecoration: "none",
                }}
              >
                Payer {price}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        className="mx-auto box-border w-full max-w-[1440px]"
        style={{ ...pagePad, paddingTop: 64, paddingBottom: 64 }}
      >
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 16 }}>
          {SHOTS.map((shot) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={shot.alt}
              src={shot.src}
              alt={shot.alt}
              style={{ display: "block", width: "100%", height: 280, objectFit: "cover", borderRadius: 26 }}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
