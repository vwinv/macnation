"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export default function CartDropdown() {
  const { count } = useCart();

  return (
    <Link
      href="/panier"
      aria-label="Voir le panier"
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center text-white"
      style={{ borderRadius: 22, textDecoration: "none" }}
    >
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
        <path d="M5 8h14l-1 12H6L5 8z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      {count > 0 ? (
        <span
          className="absolute box-border text-center"
          style={{
            top: 2,
            right: 0,
            minWidth: 18,
            height: 18,
            padding: "0 4px",
            borderRadius: 9,
            background: "#FFFFFF",
            color: "#0B0B0B",
            fontSize: 11,
            fontWeight: 600,
            lineHeight: "18px",
          }}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
