"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { navLinks } from "@/lib/assets";
import AccountNav from "@/components/AccountNav";
import CartDropdown from "@/components/CartDropdown";
import Logo from "@/components/Logo";
import ReserveLink from "@/components/ReserveLink";
import ThemeToggle from "@/components/ThemeToggle";

const pad = {
  paddingLeft: "clamp(20px, 4.4vw, 64px)",
  paddingRight: "clamp(20px, 4.4vw, 64px)",
} as const;

function navStyle(active: boolean): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    minHeight: 44,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: active ? 600 : 400,
    textDecoration: "none",
    boxShadow: active ? "inset 0 -3px 0 #D6AB2B" : "none",
  };
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      style={{ background: "#0B0B0B", color: "#FFFFFF", borderBottom: "1px solid #262626" }}
    >
      <nav
        aria-label="Main"
        className="mx-auto box-border flex w-full max-w-[1440px] items-center"
        style={{ ...pad, minHeight: 76, gap: 12 }}
      >
        <Link
          href="/"
          aria-label="MAC NATION accueil"
          className="relative mr-auto flex shrink-0 items-center"
          onClick={() => setOpen(false)}
        >
          <Logo className="h-[50px] w-[104px] max-w-none" priority onDark />
        </Link>

        <div className="mn-nav-desk items-center" style={{ gap: 36, marginRight: 24 }}>
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href} style={navStyle(active)}>
                {link.label}
              </Link>
            );
          })}
          <AccountNav style={navStyle(pathname.startsWith("/compte"))} />
        </div>

        <ThemeToggle tone="ghost" className="h-11 w-11" />
        <CartDropdown />

        <span className="mn-nav-desk" style={{ marginLeft: 8 }}>
          <ReserveLink
            className="mn-gold-cta inline-flex items-center justify-center"
            style={{
              minHeight: 46,
              padding: "0 22px",
              borderRadius: 22,
              fontSize: 15,
              fontWeight: 500,
              lineHeight: 1.2,
              textDecoration: "none",
            }}
          >
            Réserver
          </ReserveLink>
        </span>

        <span className="mn-nav-burger">
          <button
            type="button"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center bg-transparent p-0 text-white"
            style={{ border: 0, borderRadius: 22 }}
          >
            {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
          </button>
        </span>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.nav
            aria-label="Menu mobile"
            className="mn-nav-burger mx-auto w-full max-w-[1440px] flex-col overflow-hidden"
            style={{ ...pad, paddingBottom: 24, paddingTop: 12, gap: 4, borderTop: "1px solid #3A3A3A" }}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)} style={navStyle(active)}>
                  {link.label}
                </Link>
              );
            })}
            <AccountNav onClick={() => setOpen(false)} style={navStyle(pathname.startsWith("/compte"))} />
            <ReserveLink
              className="mn-gold-cta inline-flex items-center justify-center"
              onClick={() => setOpen(false)}
              style={{
                marginTop: 8,
                minHeight: 52,
                padding: "0 26px",
                borderRadius: 22,
                fontSize: 16,
                fontWeight: 500,
                lineHeight: 1.2,
                textDecoration: "none",
              }}
            >
              Réserver
            </ReserveLink>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
