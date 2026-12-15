"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Logo from "@/components/Logo";
import { easeOut } from "@/lib/motion";
import { useMarkMotionReady } from "@/components/motion/MotionReady";

export default function Preloader() {
  const prefersReduced = useReducedMotion();
  const markReady = useMarkMotionReady();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [fade, setFade] = useState(false);

  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduced);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    if (reduce) {
      html.style.overflow = "";
      setVisible(false);
      markReady();
      return;
    }
    html.style.overflow = "hidden";
    const fadeTimer = window.setTimeout(() => setFade(true), 1750);
    const hideTimer = window.setTimeout(() => {
      html.style.overflow = "";
      setVisible(false);
      markReady();
    }, 2300);
    return () => {
      html.style.overflow = "";
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [mounted, reduce, markReady]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-black transition-opacity duration-500 ${
        fade ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden="true"
    >
      <div className="relative flex flex-col items-center" style={{ perspective: 1200 }}>
        <motion.div
          className="absolute h-64 w-64 rounded-full bg-[#e0b12c]/15 blur-3xl"
          animate={{ scale: [0.8, 1.15, 0.9], opacity: [0.2, 0.55, 0.25] }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
        <motion.div
          className="relative"
          style={{ transformStyle: "preserve-3d" }}
          initial={{ rotateY: -240, scale: 0.4, opacity: 0 }}
          animate={{ rotateY: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: easeOut }}
        >
          <div className="relative drop-shadow-[0_0_32px_rgba(224,177,44,0.6)]">
            <Logo className="h-20 w-52" title="" priority onDark />
          </div>
        </motion.div>
        <motion.p
          className="mt-7 font-bebas text-3xl tracking-[0.28em] text-white"
          initial={{ opacity: 0, y: 14, letterSpacing: "0.08em" }}
          animate={{ opacity: 1, y: 0, letterSpacing: "0.28em" }}
          transition={{ delay: 0.5, duration: 0.7, ease: easeOut }}
        >
          MAC NATION
        </motion.p>
        <motion.div
          className="gold-line mt-5 h-px w-16 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.85, duration: 0.7, ease: easeOut }}
        />
      </div>
    </div>
  );
}
