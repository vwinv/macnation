"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

export default function GoldDust({
  className = "",
  count = 70,
  clip = false,
}: {
  className?: string;
  count?: number;
  clip?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.25,
      s: Math.random() * 0.28 + 0.04,
      a: Math.random() * 0.55 + 0.12,
      drift: (Math.random() - 0.5) * 0.08,
    }));

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      frame += 1;
      for (const p of particles) {
        p.y += p.s / 780;
        p.x += p.drift / 1400;
        if (p.y > 1.05) p.y = -0.04;
        if (p.x > 1.05) p.x = 0;
        if (p.x < -0.05) p.x = 1;
        ctx.beginPath();
        ctx.fillStyle = `rgba(224,177,44,${p.a * (0.5 + Math.sin(frame * 0.018 + p.x * 10) * 0.4)})`;
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduce, count]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none block h-full w-full ${clip ? "" : ""} ${className}`}
    />
  );
}
