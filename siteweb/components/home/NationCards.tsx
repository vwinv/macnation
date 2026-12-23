"use client";

import { useState } from "react";
import Link from "next/link";
import MembershipDeck, { MEMBERSHIP_PLANS } from "@/components/membership/MembershipDeck";

export default function NationCards({
  title = "Votre carte de la nation.",
  text = "Quatre abonnements, valables à Nord Foire. Payez en ligne par Wave, Orange Money ou Free Money.",
}: {
  title?: string;
  text?: string;
}) {
  const [selected, setSelected] = useState("signature");
  const [flipped, setFlipped] = useState(false);
  const current = MEMBERSHIP_PLANS.find((p) => p.id === selected) ?? MEMBERSHIP_PLANS[2];

  return (
    <section aria-label="Votre carte de la nation">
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
          className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
          style={{
            paddingLeft: "clamp(20px, 2.8vw, 40px)",
            paddingRight: "clamp(20px, 2.8vw, 40px)",
            paddingTop: "clamp(40px, 4.6vw, 66px)",
            paddingBottom: "clamp(40px, 4.6vw, 66px)",
            gap: 56,
          }}
        >
          <div className="flex flex-wrap items-end justify-between" style={{ gap: 24 }}>
            <h2
              className="mn-display m-0 max-w-[16ch] text-balance leading-none"
              style={{ fontSize: "clamp(32px, 4.2vw, 60px)" }}
            >
              {title}
            </h2>
            <p className="m-0 max-w-[360px] text-[16px] leading-[26px] text-[#565656]">
              {text}
            </p>
          </div>

          <MembershipDeck
            selected={selected}
            flipped={flipped}
            onSelect={(id) => {
              setSelected(id);
              setFlipped(false);
            }}
            onToggleFlip={() => setFlipped((v) => !v)}
          />

          <div>
            <Link
              href={`/abonnements/payer/${current.id}`}
              className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] bg-[#0B0B0B] px-[26px] text-[16px] font-medium leading-[1.2] text-white transition-[filter] hover:brightness-110 active:scale-[0.98]"
            >
              Continuer avec {current.t}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
