"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import ReserveLink from "@/components/ReserveLink";
import { useTheme } from "@/components/ThemeProvider";
import { SERVICE_FILTERS, services as mockServices } from "@/lib/data";
import { parseFcfa } from "@/lib/money";

type Item = (typeof mockServices)[number];

function money(n: number) {
  return `${String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0F`;
}

function priceOf(item: Item) {
  if (/sur devis/i.test(item.price)) return "Sur devis";
  const n = parseFcfa(item.price);
  if (/à partir|dès/i.test(item.price)) return `Dès ${money(n)}`;
  return money(n);
}

function caption(item: Item) {
  const text = item.description.endsWith(".") ? item.description : `${item.description}.`;
  return `${text} ${item.duration}.`;
}

const pagePad = {
  paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
  paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
} as const;

const pill: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  boxSizing: "border-box",
  minHeight: 46,
  padding: "0 18px",
  borderRadius: 22,
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 500,
  lineHeight: 1.2,
  textDecoration: "none",
  cursor: "pointer",
  flex: 1,
};

export default function PrestationsPage() {
  const { dark } = useTheme();
  const [cat, setCat] = useState<(typeof SERVICE_FILTERS)[number]>("Tout");
  const [open, setOpen] = useState<Item | null>(null);

  const list = useMemo(
    () => (cat === "Tout" ? mockServices : mockServices.filter((item) => item.category === cat)),
    [cat],
  );

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <main className="mn-page" data-theme={dark ? "nuit" : "jour"} style={{ paddingTop: 76 }}>
      <section
        className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
        style={{ ...pagePad, paddingTop: "clamp(48px, 6vw, 88px)", paddingBottom: 48, gap: 40 }}
      >
        <div className="flex flex-wrap items-end justify-between" style={{ gap: "24px 40px" }}>
          <h1
            className="mn-display m-0 text-balance"
            style={{ fontSize: "clamp(36px, 5vw, 72px)", lineHeight: 1, color: "var(--ink)" }}
          >
            Prestations
          </h1>
          <p className="m-0 max-w-[340px]" style={{ fontSize: 17, lineHeight: "28px", color: "var(--soft)" }}>
            Au salon de Nord Foire ou à domicile. Hommes, ados et enfants. Tarifs en francs CFA.
          </p>
        </div>
        <div role="group" aria-label="Filtrer" className="flex flex-wrap" style={{ gap: 8 }}>
          {SERVICE_FILTERS.map((f) => {
            const on = f === cat;
            return (
              <button
                key={f}
                type="button"
                className="mn-b"
                aria-pressed={on}
                onClick={() => setCat(f)}
                style={{
                  minHeight: 46,
                  padding: "0 20px",
                  borderRadius: 22,
                  border: `1px solid ${on ? "var(--ink)" : "var(--line)"}`,
                  background: on ? "var(--ink)" : "transparent",
                  color: on ? "var(--bg)" : "var(--ink)",
                  fontFamily: "inherit",
                  fontSize: 15,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto box-border w-full max-w-[1440px]" style={{ ...pagePad, paddingBottom: "clamp(40px, 4.6vw, 66px)" }}>
        <div
          className="grid"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(290px, 100%), 1fr))", gap: "56px 24px" }}
        >
          {list.map((item) => (
            <article key={item.id} className="flex min-w-0 flex-col" style={{ gap: 18 }}>
              <button
                type="button"
                className="mn-ph mn-b"
                aria-label={`Voir ${item.name}`}
                onClick={() => setOpen(item)}
                style={{
                  display: "block",
                  padding: 0,
                  border: 0,
                  borderRadius: 34,
                  overflow: "hidden",
                  cursor: "pointer",
                  background: "#0B0B0B",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ display: "block", width: "100%", aspectRatio: "1 / 1.080", objectFit: "cover" }}
                />
              </button>
              <div className="flex items-start justify-between" style={{ gap: 16 }}>
                <h2 className="mn-display m-0" style={{ fontSize: 23, lineHeight: "30px" }}>
                  {item.name}
                </h2>
                <span style={{ fontSize: 19, lineHeight: "30px", fontWeight: 600, textAlign: "right", whiteSpace: "nowrap" }}>
                  {priceOf(item)}
                </span>
              </div>
              <p className="m-0 flex-1" style={{ fontSize: 15, lineHeight: "24px", color: "var(--soft)" }}>
                {caption(item)}
              </p>
              <div className="flex" style={{ gap: 10 }}>
                <ReserveLink
                  serviceId={item.id}
                  className="mn-b"
                  style={{ ...pill, background: "var(--pri)", color: "var(--prifg)", border: 0 }}
                >
                  Réserver
                </ReserveLink>
                <button
                  type="button"
                  className="mn-b"
                  onClick={() => setOpen(item)}
                  style={{ ...pill, background: "transparent", color: "var(--ink)", border: "1px solid var(--ink)" }}
                >
                  Voir
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {open ? (
        <div
          className="fixed inset-0 z-[45] box-border flex items-start justify-center overflow-y-auto"
          style={{ padding: "clamp(16px, 6vw, 90px) 16px", background: "rgba(0,0,0,.6)" }}
          onClick={() => setOpen(null)}
        >
          <div
            role="dialog"
            aria-label="Détail"
            className="mn-pop relative flex w-full max-w-[940px] flex-wrap overflow-hidden"
            style={{ borderRadius: 34, background: "var(--bg)", color: "var(--ink)" }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={open.image}
              alt={open.name}
              style={{
                flex: "1 1 320px",
                minWidth: 0,
                width: "100%",
                height: "clamp(280px, 36vw, 520px)",
                objectFit: "cover",
              }}
            />
            <div
              className="box-border flex min-w-0 flex-[1_1_320px] flex-col justify-center"
              style={{ padding: "clamp(24px, 3vw, 44px)", gap: 18 }}
            >
              <div style={{ fontSize: 15, color: "var(--soft)" }}>
                {open.category}, {open.duration}
              </div>
              <h2 className="mn-display m-0 text-balance" style={{ fontSize: "clamp(30px, 2.65vw, 38px)", lineHeight: 1, color: "var(--ink)" }}>
                {open.name}
              </h2>
              <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
                {open.description}
              </p>
              <div style={{ fontSize: 26, fontWeight: 600 }}>{priceOf(open)}</div>
              <ReserveLink
                serviceId={open.id}
                className="mn-b inline-flex items-center justify-center"
                onClick={() => setOpen(null)}
                style={{
                  minHeight: 52,
                  padding: "0 26px",
                  borderRadius: 22,
                  background: "var(--pri)",
                  color: "var(--prifg)",
                  border: 0,
                  fontFamily: "inherit",
                  fontSize: 16,
                  fontWeight: 500,
                  lineHeight: 1.2,
                  textDecoration: "none",
                  width: "fit-content",
                }}
              >
                Réserver
              </ReserveLink>
            </div>
            <span className="absolute" style={{ top: 12, right: 12, display: "inline-flex", borderRadius: 22, background: "var(--bg)" }}>
              <button
                type="button"
                className="mn-b"
                aria-label="Fermer"
                onClick={() => setOpen(null)}
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 44,
                  height: 44,
                  padding: 0,
                  border: 0,
                  borderRadius: 22,
                  background: "transparent",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </span>
          </div>
        </div>
      ) : null}
    </main>
  );
}
