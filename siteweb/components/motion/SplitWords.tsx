"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { easeOut } from "@/lib/motion";

export default function SplitWords({
  text,
  className = "",
  delay = 0,
  as: Tag = "span",
  inView = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  inView?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.05, margin: "120px 0px" });
  const [fallback, setFallback] = useState(!inView);
  const words = text.split(" ").filter(Boolean);

  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setFallback(true), 900);
    return () => window.clearTimeout(t);
  }, [inView]);

  const show = Boolean(reduce) || !inView || seen || fallback;

  return (
    <Tag ref={ref as never} className={className}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="inline-block pr-[0.28em] last:pr-0"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: reduce ? 0 : 0.7, delay: reduce || !show ? 0 : delay + i * 0.07, ease: easeOut }}
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
