"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Calculator,
  CalendarBlank,
  ChartLine,
  Coins,
  CreditCard,
  Crown,
  Images,
  List,
  Newspaper,
  Receipt,
  ShoppingBag,
  SignOut,
  SquaresFour,
  Users,
  X,
} from "@phosphor-icons/react";
import { useTheme } from "@/components/ThemeProvider";
import Logo from "@/components/Logo";

const GROUPS = [
  {
    label: "Salon",
    items: [
      { href: "/admin", label: "Tableau de bord", Icon: ChartLine },
      { href: "/admin/agenda", label: "Agenda", Icon: CalendarBlank },
      { href: "/admin/clients", label: "Clients", Icon: Users },
      { href: "/admin/abonnements", label: "Abonnements", Icon: Crown },
    ],
  },
  {
    label: "Boutique",
    items: [
      { href: "/admin/commandes", label: "Commandes", Icon: ShoppingBag },
      { href: "/admin/services", label: "Catalogue", Icon: SquaresFour },
      { href: "/admin/contenu", label: "Contenu du site", Icon: Images },
      { href: "/admin/blog", label: "Blog", Icon: Newspaper },
      { href: "/admin/notifications", label: "Notifications", Icon: Bell },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/admin/factures", label: "Factures", Icon: Receipt },
      { href: "/admin/paiements", label: "Paiements", Icon: CreditCard },
      { href: "/admin/caisse", label: "Caisse", Icon: Coins },
      { href: "/admin/compta", label: "Compta", Icon: Calculator },
    ],
  },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function itemStyle(active: boolean): CSSProperties {
  return {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 42,
    padding: "0 12px",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: active ? 600 : 400,
    textDecoration: "none",
    color: active ? "#FFFFFF" : "#9A9A9A",
    background: active ? "#1A1A1A" : "transparent",
    boxShadow: active ? "inset 3px 0 0 #D6AB2B" : "none",
  };
}

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { dark, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  const nav = (
    <>
      <div className="relative px-5 pb-3 pt-8">
        <Link href="/admin" aria-label="MAC NATION" className="flex justify-center">
          <Logo className="h-14 w-36" priority onDark />
        </Link>
        <p className="mt-2 text-center text-[11px] tracking-[0.18em] text-[#8A8A8A]">BACKOFFICE</p>
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setOpen(false)}
          className="absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center bg-transparent text-white md:hidden"
          style={{ border: 0, borderRadius: 22 }}
        >
          <X size={16} weight="bold" />
        </button>
      </div>
      <nav className="mt-4 flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[11px] font-medium tracking-[0.16em] text-[#8A8A8A]">{group.label}</p>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link key={item.href} href={item.href} style={itemStyle(active)}>
                    <item.Icon size={18} weight={active ? "fill" : "regular"} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-3 pb-3">
        <div
          className="flex rounded-full p-1"
          style={{ background: "#1A1A1A", border: "1px solid #3A3A3A" }}
        >
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className="mn-b flex-1 cursor-pointer text-xs font-medium"
            style={{
              minHeight: 36,
              borderRadius: 999,
              border: 0,
              background: dark ? "#FFFFFF" : "transparent",
              color: dark ? "#0B0B0B" : "#B5B5B5",
              boxShadow: "none",
            }}
          >
            Nuit
          </button>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className="mn-b flex-1 cursor-pointer text-xs font-medium"
            style={{
              minHeight: 36,
              borderRadius: 999,
              border: 0,
              background: !dark ? "#FFFFFF" : "transparent",
              color: !dark ? "#0B0B0B" : "#B5B5B5",
              boxShadow: "none",
            }}
          >
            Jour
          </button>
        </div>
        <Link
          href="/"
          className="mt-3 flex items-center justify-center"
          style={{
            minHeight: 44,
            borderRadius: 22,
            border: "1px solid #3A3A3A",
            color: "#FFFFFF",
            fontSize: 14,
            textDecoration: "none",
          }}
        >
          Voir le site
        </Link>
      </div>
      <button
        type="button"
        onClick={() => void logout()}
        className="mn-b mx-3 mb-5 flex cursor-pointer items-center justify-center gap-2"
        style={{
          minHeight: 44,
          borderRadius: 22,
          border: 0,
          background: "transparent",
          color: "#B5B5B5",
          fontSize: 14,
        }}
      >
        <SignOut size={16} />
        Déconnexion
      </button>
    </>
  );

  return (
    <>
      <div
        className="sticky top-0 z-20 flex items-center justify-between px-4 no-print md:hidden"
        style={{ minHeight: 76, background: "#0B0B0B", borderBottom: "1px solid #262626" }}
      >
        <Link href="/admin" aria-label="MAC NATION" className="inline-flex items-center">
          <Logo className="h-12 w-28" onDark />
        </Link>
        <button
          type="button"
          aria-label="Ouvrir le menu"
          onClick={() => setOpen(true)}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center bg-transparent text-white"
          style={{ border: 0, borderRadius: 22 }}
        >
          <List size={20} weight="bold" />
        </button>
      </div>
      {open ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-black/50 no-print md:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col no-print transition-transform md:sticky md:top-0 md:h-dvh md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "#0B0B0B", color: "#FFFFFF", borderRight: "1px solid #262626" }}
      >
        {nav}
      </aside>
    </>
  );
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print cursor-pointer"
      style={{
        minHeight: 44,
        padding: "0 22px",
        borderRadius: 22,
        fontSize: 15,
        fontWeight: 500,
        border: "1px solid var(--line)",
        background: "transparent",
        color: "var(--ink)",
      }}
    >
      Imprimer
    </button>
  );
}
