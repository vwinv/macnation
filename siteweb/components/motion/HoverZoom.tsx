"use client";

import { motion, useReducedMotion } from "motion/react";
import { scrollViewport } from "@/lib/motion";
import { useMotionReady } from "@/components/motion/MotionReady";

export default function HoverZoom({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const ready = useMotionReady();
  return (
    <motion.div
      key={ready ? "live" : "wait"}
      className={`overflow-hidden ${className}`}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
      whileInView={ready && !reduce ? { opacity: 1, y: 0, scale: 1 } : reduce ? { opacity: 1, y: 0, scale: 1 } : undefined}
      viewport={scrollViewport}
      transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={reduce ? undefined : { scale: 1.02 }}
    >
      <motion.div
        className="relative h-full w-full"
        whileHover={reduce ? undefined : { scale: 1.08 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
