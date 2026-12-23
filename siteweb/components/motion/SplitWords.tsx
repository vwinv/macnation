"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { easeOut } from "@/lib/motion";
import { useMotionReady } from "@/components/motion/MotionReady";
import { useScrollInView } from "@/components/motion/useScrollInView";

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
  const ready = useMotionReady();
  const seen = useScrollInView(ref, Boolean(ready && inView && !reduce));
  const words = text.split(" ").filter(Boolean);
  const show = Boolean(reduce) || !inView || seen;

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
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </Tag>
  );
}
