"use client";

import { useEffect, useState, type RefObject } from "react";

export function useScrollInView(ref: RefObject<Element | null>, enabled: boolean) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!enabled || seen) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.35, rootMargin: "-12% 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, seen, ref]);

  return seen;
}
