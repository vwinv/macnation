"use client";

import { useEffect, useState } from "react";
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
import { easeOut } from "@/lib/motion";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 700);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <motion.header
      className="fixed top-5 z-50 w-full px-4 sm:px-8 lg:left-1/2 lg:w-auto lg:-translate-x-1/2 lg:px-0"
      initial={{ y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.4, ease: easeOut }}
    >
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-full flex-col rounded-[19px] bg-black/90 ring-1 ring-white/15 backdrop-blur-md lg:flex-row"
      >
        <div className="flex w-full items-center justify-between gap-3 p-4 sm:gap-5 lg:gap-6">
          <Link href="/" aria-label="Go to home" className="relative flex shrink-0 items-center justify-center px-1">
            <Logo className="h-10 w-28 max-w-none shrink-0 sm:h-11 sm:w-32 lg:h-12 lg:w-40" priority onDark />
          </Link>
          <ul
            className={`hidden flex-2 items-center gap-4 px-8 lg:flex ${
              ready ? "opacity-100 scale-y-100" : "opacity-0 scale-y-[0.96]"
            } origin-center transition-all duration-500`}
          >
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href} className="relative flex h-full items-center justify-center">
                  <Link
                    href={link.href}
                    className={`group relative whitespace-nowrap p-3 text-sm tracking-wide transition-all duration-300 hover:scale-[1.03] hover:text-white ${
                      active ? "text-white" : "text-white/55"
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-[#e0b12c] transition-transform duration-300 ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
          <AccountNav className="relative hidden whitespace-nowrap p-3 text-sm tracking-wide text-white/55 transition-all duration-300 hover:scale-[1.03] hover:text-white sm:block" />
          <CartDropdown />
          <ThemeToggle />
          <ReserveLink className="btn-gold relative inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-5 text-[14px] font-medium transition-all duration-300 active:scale-[0.98] sm:px-8">
            Réserver
          </ReserveLink>
          <button
            type="button"
            aria-label={open ? "Fermer le menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white ring-1 ring-white/20 transition-all duration-300 lg:hidden"
          >
            {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
          </button>
        </div>
        <AnimatePresence>
          {open ? (
            <motion.ul
              className="flex flex-col gap-1 overflow-hidden px-6 pb-6 lg:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: easeOut }}
            >
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-lg px-3 py-3 text-sm text-white transition-colors hover:bg-white/10"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <AccountNav className="block rounded-lg px-3 py-3 text-sm text-white transition-colors hover:bg-white/10" />
              </li>
              <li>
                <ThemeToggle variant="menu" />
              </li>
            </motion.ul>
          ) : null}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
