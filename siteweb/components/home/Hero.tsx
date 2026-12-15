"use client";

import { useEffect, useRef, useState } from "react";
import CatalogImage from "@/components/CatalogImage";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { assets } from "@/lib/assets";
import { easeOut } from "@/lib/motion";
import GoldDust from "@/components/motion/GoldDust";
import Magnetic from "@/components/motion/Magnetic";
import SplitWords from "@/components/motion/SplitWords";

const ENTER = 2.05;

export default function Hero({
  title = "Un lieu. Une nation. Une expérience.",
  cta = "Prendre rendez-vous",
  secondaryCta = "Faire un abonnement",
  image = assets.hero,
}: {
  title?: string;
  cta?: string;
  secondaryCta?: string;
  image?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduced);
  const root = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: root,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 90]);

  return (
    <div
      ref={root}
      className="relative mb-2 flex min-h-[88dvh] w-full flex-col items-center justify-end overflow-hidden pb-6"
    >
      <div className="pointer-events-none absolute top-0 left-0 z-[3] h-[70vh] w-full">
        <div className="absolute inset-0" style={{ clipPath: "polygon(0% 0%, 100% 0%, 50% 58%)" }}>
          <GoldDust count={90} />
        </div>
      </div>

      <motion.div
        className="absolute inset-0 z-0 overflow-hidden"
        initial={{ opacity: 0, scale: 1.12 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduce ? 0 : 1.8, ease: easeOut, delay: reduce ? 0 : 0.25 }}
        style={reduce ? undefined : { y: imageY }}
      >
        <div className="absolute inset-0 ken-burns-slow">
          <CatalogImage
            src={image}
            alt="Barbers et clients au salon MAC NATION, Nord Foire"
            priority
            sizes="100vw"
            className="object-cover object-[50%_38%]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-black/20" />
      </motion.div>

      <div className="relative z-10 flex max-w-full flex-col items-center justify-center pb-13 sm:pb-2">
        <motion.span
          className="mb-3 text-[11px] tracking-[0.42em] text-[#e0b12c]"
          initial={{ opacity: 0, letterSpacing: "0.12em" }}
          animate={{ opacity: 1, letterSpacing: "0.42em" }}
          transition={{ duration: reduce ? 0 : 1.2, delay: reduce ? 0 : ENTER, ease: easeOut }}
        >
          NORD FOIRE · DAKAR
        </motion.span>
        <SplitWords
          as="h1"
          text={title}
          inView={false}
          delay={reduce ? 0 : ENTER + 0.12}
          className="relative block max-w-[18ch] p-4 px-5 text-center text-[42px] leading-[1.05] font-bebas font-bold text-white uppercase drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] sm:max-w-full sm:text-[58px] md:text-[68px]"
        />
        <motion.div
          className="gold-line mb-6 h-px w-24 origin-center"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : ENTER + 0.7, ease: easeOut }}
        />
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : ENTER + 0.85, ease: easeOut }}
        >
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <Magnetic>
              <div className="neon-card flex w-auto flex-col items-center justify-center rounded-[16px] p-[.4rem] lg:p-[.6rem]">
                <Link
                  href="/rendez-vous"
                  className="bbx-shine-sweep btn-gold flex cursor-pointer items-center justify-center gap-x-3 rounded-[10px] px-3.5 py-3.5 text-md font-medium transition-all duration-300 active:scale-[0.98] sm:px-6 sm:text-lg"
                >
                  {cta}
                </Link>
              </div>
            </Magnetic>
            <Magnetic strength={12}>
              <Link
                href="/abonnements"
                className="btn-black inline-flex h-[52px] items-center justify-center rounded-[10px] px-5 text-sm font-medium transition-all duration-300 active:scale-[0.98] sm:text-base"
              >
                {secondaryCta}
              </Link>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
