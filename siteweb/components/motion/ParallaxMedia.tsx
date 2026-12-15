"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export default function ParallaxMedia({
  children,
  className = "",
  strength = 70,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.14, 1.02]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      {reduce ? (
        <div className="relative h-full min-h-inherit w-full">{children}</div>
      ) : (
        <motion.div className="relative -top-[9%] h-[118%] min-h-[inherit] w-full will-change-transform" style={{ y, scale }}>
          {children}
        </motion.div>
      )}
    </div>
  );
}
