"use client";

import { useState } from "react";
import Link from "next/link";
import CatalogImage from "@/components/CatalogImage";
import ReserveLink from "@/components/ReserveLink";
import type { CatalogService } from "@/lib/api";
import { formatFcfa, formatServicePrice, isQuotedService } from "@/lib/money";

function priceText(s: CatalogService) {
  if (isQuotedService(s.price, s.priceLabel)) return "Sur devis";
  const label = (s.priceLabel || "").trim();
  if (/dès|à partir/i.test(label)) {
    const n = s.price != null ? formatFcfa(s.price) : label.replace(/à partir de/i, "Dès");
    return /dès/i.test(n) ? n : `Dès ${n}`;
  }
  if (/domicile/i.test(s.name) && s.price != null) return `Dès ${formatFcfa(s.price)}`;
  return formatServicePrice(s.price, s.priceLabel);
}

function caption(s: CatalogService) {
  const text = (s.description || "").trim();
  const dur = (s.duration || "").trim();
  if (!text) return dur ? `${dur}.` : "";
  if (!dur) return text.endsWith(".") ? text : `${text}.`;
  return `${text.endsWith(".") ? text : `${text}.`} ${dur}.`;
}

export default function ChooseCut({ services }: { services: CatalogService[] }) {
  const [active, setActive] = useState(0);
  if (!services.length) return null;
  const current = services[Math.min(active, services.length - 1)] ?? services[0];

  return (
    <section className="bg-white" aria-label="Choisissez votre coupe">
      <div
        className="box-border"
        style={{
          background: "#0B0B0B",
          color: "#FFFFFF",
          borderRadius: "clamp(28px, 3.2vw, 46px)",
          width: "calc(min(100%, 1440px) - 2 * clamp(8px, calc(10vw - 44px), 100px))",
          margin: "clamp(20px, 4vw, 56px) auto 12px",
        }}
      >
        <div
          className="mx-auto w-full max-w-[1440px] box-border"
          style={{
            paddingLeft: "clamp(20px, 2.8vw, 40px)",
            paddingRight: "clamp(20px, 2.8vw, 40px)",
            paddingTop: "clamp(40px, 4.6vw, 66px)",
            paddingBottom: "clamp(40px, 4.6vw, 66px)",
          }}
        >
          <div
            className="flex flex-wrap items-stretch"
            style={{ gap: "clamp(32px, 5vw, 80px)" }}
          >
            <div className="flex min-w-0 flex-[999_1_560px] flex-col" style={{ gap: 36 }}>
              <h2
                className="m-0 text-balance font-extrabold leading-none tracking-[-0.03em]"
                style={{ fontSize: "clamp(30px, 3.7vw, 54px)" }}
              >
                Choisissez
                <br />
                votre coupe.
              </h2>
              <div className="border-t border-[#3A3A3A]">
                {services.map((s, i) => {
                  const on = i === active;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      className="flex w-full min-h-[62px] cursor-pointer items-center justify-between gap-4 border-0 border-b border-[#3A3A3A] bg-transparent py-2 text-left transition-colors duration-200"
                      style={{ color: on ? "#FFFFFF" : "#8F8F8F" }}
                    >
                      <span
                        className="font-extrabold leading-[1.15]"
                        style={{ fontSize: "clamp(21px, 2.35vw, 34px)" }}
                      >
                        {s.name}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-[17px] font-medium">
                        {priceText(s)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-w-0 max-w-[560px] flex-[1_1_420px] flex-col" style={{ gap: 20 }}>
              <div className="relative min-h-[236px] flex-1 overflow-hidden rounded-[34px] bg-[#1A1A1A] sm:min-h-[360px]">
                <CatalogImage
                  src={current.image}
                  alt={current.name}
                  sizes="(min-width: 1024px) 32vw, 100vw"
                  className="object-cover"
                />
              </div>
              <p className="m-0 text-[16px] leading-[26px] text-[#C9C9C9]">{caption(current)}</p>
              <div className="flex flex-wrap gap-3">
                <ReserveLink
                  serviceId={current.id}
                  className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] bg-[#FFFFFF] px-[26px] text-[16px] font-medium text-[#0B0B0B] transition-[filter] hover:brightness-110 active:scale-[0.98]"
                >
                  Réserver
                </ReserveLink>
                <Link
                  href="/services"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] border border-white bg-transparent px-[26px] text-[16px] font-medium text-white transition-[filter] hover:brightness-110 active:scale-[0.98]"
                >
                  Toutes les prestations
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
