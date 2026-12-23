"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import CatalogImage from "@/components/CatalogImage";
import { people } from "@/lib/assets";

const INTERVAL = 10_000;

function uniqueSlides(primary: string, extra: string[]) {
  return [...new Set([people.cut, primary, ...extra].filter(Boolean))].slice(0, 4);
}

function splitTitle(title: string) {
  const parts = title.replace(/\s+/g, " ").trim().split(/(?<=\.)\s+/).filter(Boolean);
  if (parts.length < 2) return { line1: title, line2: "" };
  return { line1: parts.slice(0, -1).join(" "), line2: parts[parts.length - 1] };
}

function salonStatus(place = "Nord Foire") {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Dakar" }));
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const open = day === 0 ? 12 * 60 : 10 * 60;
  const closeH = day === 0 ? 20 : 21;
  const close = closeH * 60;
  if (minutes >= open && minutes < close) return `Ouvert jusqu'à ${closeH}h, ${place}`;
  if (minutes < open) return `Ouvre à ${day === 0 ? 12 : 10}h, ${place}`;
  return day === 6 ? `Ouvre demain à 12h, ${place}` : `Ouvre demain à 10h, ${place}`;
}

export default function Hero({
  title = "Un lieu. Une nation. Une expérience.",
  cta = "Prendre rendez-vous",
  secondaryCta = "Faire un abonnement",
  image = people.cut,
  images = [],
  city = "Nord Foire",
}: {
  title?: string;
  cta?: string;
  secondaryCta?: string;
  image?: string;
  images?: string[];
  hours?: string;
  city?: string;
}) {
  const prefersReduced = useReducedMotion();
  const slides = uniqueSlides(image, images);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState(`Ouvert jusqu'à 21h, ${city}`);
  const { line1, line2 } = splitTitle(title);
  const reduce = Boolean(prefersReduced);

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => (i + dir + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    setStatus(salonStatus(city));
    const id = window.setInterval(() => setStatus(salonStatus(city)), 60_000);
    return () => window.clearInterval(id);
  }, [city]);

  useEffect(() => {
    if (reduce || slides.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => window.clearInterval(id);
  }, [reduce, slides.length, index]);

  return (
    <section className="relative h-dvh min-h-[640px] w-full overflow-hidden bg-black">
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={slides[index]}
          className="absolute inset-0 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 1.1, ease: "easeInOut" }}
        >
          <CatalogImage
            src={slides[index]}
            alt="Salon MAC NATION, Nord Foire"
            priority
            sizes="100vw"
            className="object-cover object-[50%_38%]"
          />
        </motion.div>
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/10" />

      <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-10 pt-24 sm:px-10 sm:pb-14 lg:px-16 lg:pb-16">
        <p className="mb-4 flex items-center gap-2.5 text-[14px] font-medium text-white sm:mb-5">
          <span className="size-2 shrink-0 rounded-full bg-[#e0b12c]" />
          {status}
        </p>
        <h1 className="max-w-[14ch] text-[40px] leading-[1.05] font-extrabold tracking-[-0.035em] text-white sm:max-w-[16ch] sm:text-[56px] lg:text-[72px]">
          {line1}
          {line2 ? (
            <>
              <br />
              {line2}
            </>
          ) : null}
        </h1>

        <div className="mt-7 flex flex-col gap-6 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/rendez-vous"
              className="btn-gold inline-flex h-12 items-center justify-center rounded-full px-7 text-[14px] font-semibold transition-all active:scale-[0.98]"
            >
              {cta}
            </Link>
            <Link
              href="/abonnements"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/45 bg-black/25 px-7 text-[14px] font-semibold text-white backdrop-blur-[2px] transition-colors hover:bg-white/10"
            >
              {secondaryCta}
            </Link>
          </div>

          {slides.length > 1 ? (
            <div className="flex items-center gap-5 self-end sm:self-auto">
              <div className="flex items-center gap-2" aria-hidden>
                {slides.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`Image ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-[2px] rounded-full transition-all duration-500 ${
                      i === index ? "w-8 bg-white" : "w-5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Image précédente"
                  onClick={() => go(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-white transition-colors hover:bg-white/10"
                >
                  <CaretLeft size={18} weight="bold" />
                </button>
                <button
                  type="button"
                  aria-label="Image suivante"
                  onClick={() => go(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-white transition-colors hover:bg-white/10"
                >
                  <CaretRight size={18} weight="bold" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
