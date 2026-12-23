"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import ReserveLink from "@/components/ReserveLink";
import { useTheme } from "@/components/ThemeProvider";

const NAV = [
  { href: "/services", label: "Prestations" },
  { href: "/boutique", label: "Boutique" },
  { href: "/abonnements", label: "Abonnements" },
  { href: "/compte", label: "Mon compte" },
] as const;

const LEGAL = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/privacy", label: "Politique de confidentialité" },
  { href: "/retours", label: "Retours & remboursements" },
  { href: "/envois", label: "Politique d’envois" },
  { href: "/cgv", label: "CGV" },
  { href: "/cgu", label: "CGU" },
] as const;

export default function Footer() {
  const pathname = usePathname();
  const { dark } = useTheme();
  const stage = pathname === "/abonnements";
  return (
    <div style={{ background: stage ? (dark ? "#262626" : "#E8E8E8") : "#FFFFFF" }}>
      <footer
        id="mainFooter"
        style={{
          borderRadius: "clamp(28px, 3.2vw, 46px) clamp(28px, 3.2vw, 46px) 0 0",
          background: "#0B0B0B",
          color: "#FFFFFF",
        }}
      >
        <div
          className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
          style={{
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(44px, 5.3vw, 76px)",
            paddingBottom: 32,
            gap: "clamp(36px, 4vw, 56px)",
          }}
        >
          <div className="flex flex-wrap items-end justify-between" style={{ gap: 32 }}>
            <h2
              className="mn-display m-0 text-balance leading-none"
              style={{ fontSize: "clamp(34px, 5.3vw, 76px)", color: "#FFFFFF" }}
            >
              L’histoire s’écrit
              <br />
              à Dakar.
            </h2>
            <div className="flex flex-wrap" style={{ gap: 12 }}>
              <ReserveLink className="mn-gold-cta inline-flex min-h-[52px] items-center justify-center rounded-[22px] px-[26px] text-[16px] font-medium leading-[1.2] transition-[filter] hover:brightness-110 active:scale-[0.98]">
                Prendre rendez-vous
              </ReserveLink>
              <Link
                href="/abonnements"
                className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] border border-[#8A8A8A] bg-transparent px-[26px] text-[16px] font-medium leading-[1.2] text-white transition-[filter] hover:brightness-110 active:scale-[0.98]"
              >
                Prendre un abonnement
              </Link>
            </div>
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
              gap: 32,
              paddingTop: 40,
              borderTop: "1px solid #2F2F2F",
            }}
          >
            <Link href="/" aria-label="MAC NATION accueil" className="block w-[168px]">
              <Logo className="h-[81px] w-[168px]" title="MAC NATION" onDark />
            </Link>
            <nav className="flex flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-11 items-center text-[16px] text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="text-[16px] leading-7">
              Nord Foire, en face du service d’hygiène
              <br />
              Dakar, Sénégal
            </div>
            <div className="text-[16px] leading-7">
              Lun–Sam 10h–21h
              <br />
              Dim 12h–20h
              <br />
              <a href="tel:+221770000000" className="text-inherit">
                +221 77 000 00 00
              </a>
            </div>
          </div>

          <div className="flex flex-wrap" style={{ gap: "4px 24px" }}>
            {LEGAL.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-1 text-[13px] leading-[22px] text-[#A6A6A6] hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://www.mega-sn.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-[13px] leading-[22px] text-[#A6A6A6] hover:text-white"
            >
              copyright MEGA@2026
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
