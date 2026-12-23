"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CatalogImage from "@/components/CatalogImage";
import { people, photos } from "@/lib/assets";

const SHOTS = [
  { src: people.shampoo, alt: "Soin au lavabo", ratio: "2.1 / 1" },
  { src: photos.reception, alt: "L’accueil", ratio: "1 / 1" },
  { src: people.cut, alt: "Finitions devant le miroir", ratio: "3 / 2" },
  { src: people.waiting, alt: "L’espace d’attente", ratio: "4 / 5" },
  { src: photos.fullSalon, alt: "La grande salle", ratio: "3 / 2" },
  { src: photos.stationsGold, alt: "Les postes de coiffage", ratio: "4 / 5" },
  { src: photos.lounge, alt: "Le plafond lumineux", ratio: "3 / 2" },
  { src: photos.receptionGold, alt: "Le comptoir", ratio: "4 / 5" },
] as const;

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {dir === "prev" ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  );
}

export default function EnterSalon({
  title = "Entrez dans le salon.",
  images,
}: {
  title?: string;
  images?: string[];
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);

  const scroll = (n: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollBy({ left: n * el.clientWidth * 0.6, behavior: "smooth" });
  };

  const close = useCallback(() => setZoom(null), []);
  const step = useCallback((delta: number) => {
    setZoom((i) => (i == null ? i : (i + delta + SHOTS.length) % SHOTS.length));
  }, []);

  useEffect(() => {
    if (zoom == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom, close, step]);

  const shots = (images?.length ? images : SHOTS.map((item) => item.src)).slice(0, SHOTS.length).map((src, i) => ({
    src,
    alt: SHOTS[i]?.alt || `Photo ${i + 1}`,
    ratio: SHOTS[i]?.ratio || "3 / 2",
  }));
  const shot = zoom != null ? shots[zoom] : null;

  return (
    <section
      aria-label="Entrez dans le salon"
      className="flex flex-col"
      style={{ background: "#FFFFFF", color: "#0B0B0B", padding: "clamp(40px, 4.6vw, 66px) 0", gap: 40 }}
    >
      <div
        className="mx-auto box-border flex w-full max-w-[1440px] flex-wrap items-end justify-between"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          gap: 24,
        }}
      >
        <h2
          className="m-0 text-balance font-extrabold leading-none tracking-[-0.03em]"
          style={{ fontSize: "clamp(30px, 3.7vw, 54px)" }}
        >
          {title}
        </h2>
        <div className="flex" style={{ gap: 8 }}>
          <button
            type="button"
            aria-label="Photos précédentes"
            onClick={() => scroll(-1)}
            className="inline-flex cursor-pointer items-center justify-center border border-[#0B0B0B] bg-transparent text-[#0B0B0B] transition-[filter] hover:brightness-110 active:scale-[0.98]"
            style={{ width: 52, height: 52, borderRadius: 22, padding: 0 }}
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            aria-label="Photos suivantes"
            onClick={() => scroll(1)}
            className="inline-flex cursor-pointer items-center justify-center border border-[#0B0B0B] bg-transparent text-[#0B0B0B] transition-[filter] hover:brightness-110 active:scale-[0.98]"
            style={{ width: 52, height: 52, borderRadius: 22, padding: 0 }}
          >
            <Chevron dir="next" />
          </button>
        </div>
      </div>

      <div
        ref={strip}
        className="mn-strip"
        tabIndex={0}
        role="region"
        aria-label="Photos du salon"
        style={{
          display: "flex",
          gap: 16,
          overflowX: "auto",
          scrollBehavior: "smooth",
          margin: "0 max(clamp(20px, calc(14vw - 62px), 140px), calc((100% - 1440px) / 2 + 140px))",
          borderRadius: 26,
        }}
      >
        {shots.map((item, i) => (
          <button
            key={item.alt}
            type="button"
            className="mn-ph block shrink-0 cursor-pointer overflow-hidden border-0 bg-[#1A1A1A] p-0"
            style={{ borderRadius: 26 }}
            aria-label={`Agrandir la photo : ${item.alt}`}
            onClick={() => setZoom(i)}
          >
            <span
              className="relative block"
              style={{
                height: "clamp(240px, 29.5vw, 424px)",
                aspectRatio: item.ratio,
                width: "auto",
                borderRadius: 26,
                overflow: "hidden",
              }}
            >
              <CatalogImage src={item.src} alt={item.alt} sizes="(min-width: 900px) 50vw, 80vw" className="object-cover" />
            </span>
          </button>
        ))}
      </div>

      {shot ? (
        <div
          role="dialog"
          aria-label="Photo du salon"
          aria-modal="true"
          className="fixed inset-0 z-[60] box-border flex flex-col items-center justify-center bg-black/90 px-4 text-white"
          style={{ gap: 18 }}
          onClick={close}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shot.src}
            alt={shot.alt}
            onClick={(e) => e.stopPropagation()}
            style={{ display: "block", maxWidth: "100%", maxHeight: "calc(100vh - 130px)", borderRadius: 28 }}
          />
          <div className="flex items-center" style={{ gap: 14 }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Photo précédente"
              onClick={() => step(-1)}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[#0B0B0B] transition-[filter] hover:brightness-110"
            >
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <span className="min-w-[190px] text-center text-[15px]">{shot.alt}</span>
            <button
              type="button"
              aria-label="Photo suivante"
              onClick={() => step(1)}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[#0B0B0B] transition-[filter] hover:brightness-110"
            >
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Fermer la photo"
              onClick={close}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[#0B0B0B] transition-[filter] hover:brightness-110"
            >
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
