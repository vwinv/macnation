"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { easeOut } from "@/lib/motion";

const presets = {
  up: {
    hidden: { opacity: 0, y: 36, filter: "blur(8px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)" },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.94 },
    show: { opacity: 1, scale: 1 },
  },
  left: {
    hidden: { opacity: 0, x: -32 },
    show: { opacity: 1, x: 0 },
  },
  right: {
    hidden: { opacity: 0, x: 32 },
    show: { opacity: 1, x: 0 },
  },
  clip: {
    hidden: { opacity: 0, clipPath: "inset(8% 8% 8% 8% round 18px)" },
    show: { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 18px)" },
  },
} as const;

export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 24,
  preset = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  preset?: keyof typeof presets;
}) {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduced);
  const variant = preset === "up" && y !== 24
    ? { hidden: { opacity: 0, y, filter: "blur(8px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }
    : presets[preset];

  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.12, margin: "0px 0px 12% 0px" }}
      variants={variant}
      transition={{ duration: reduce ? 0 : 0.95, delay: reduce ? 0 : delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}
