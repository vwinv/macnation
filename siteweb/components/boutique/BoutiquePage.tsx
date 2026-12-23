"use client";

import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useTheme } from "@/components/ThemeProvider";
import { PRODUCT_FILTERS, products as mockProducts } from "@/lib/data";
import { parseFcfa } from "@/lib/money";

type Item = (typeof mockProducts)[number];

function money(n: number) {
  return `${String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0F`;
}

function priceOf(item: Item) {
  return money(parseFcfa(item.price));
}

function categoryOf(item: Item) {
  return item.category || item.tag || "";
}

const pagePad = {
  paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
  paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
} as const;

export default function BoutiquePage() {
  const { dark } = useTheme();
  const { add } = useCart();
  const [cat, setCat] = useState<(typeof PRODUCT_FILTERS)[number]>("Tout");
  const [modal, setModal] = useState<Item | null>(null);

  const list = useMemo(
    () => (cat === "Tout" ? mockProducts : mockProducts.filter((item) => categoryOf(item) === cat)),
    [cat],
  );

  useEffect(() => {
    if (!modal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setModal(null);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [modal]);

  function addItem(item: Item) {
    add({ id: item.id, name: item.name, price: parseFcfa(item.price), image: item.image }, 1, { openCart: false });
    setModal(null);
  }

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
            Boutique
            <br />
            capillaire
          </h1>
          <p className="m-0 max-w-[340px]" style={{ fontSize: 17, lineHeight: "28px", color: "var(--soft)" }}>
            Payez par Wave, Orange Money ou Free Money. Vous récupérez au salon, Nord Foire.
          </p>
        </div>
        <div role="group" aria-label="Filtrer" className="flex flex-wrap" style={{ gap: 8 }}>
          {PRODUCT_FILTERS.map((f) => {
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
        <div className="mn-shop">
          {list.map((item) => {
            const wide = item.id === "kit";
            const pri = wide ? "#FFFFFF" : "var(--ink)";
            const prifg = wide ? "#0B0B0B" : "var(--bg)";
            return (
              <article
                key={item.id}
                className={`flex min-w-0 flex-col overflow-hidden ${wide ? "mn-wide" : ""}`}
                style={{
                  borderRadius: 34,
                  background: wide ? "#0B0B0B" : "var(--tile, #F1F1F1)",
                  color: wide ? "#FFFFFF" : "var(--ink)",
                }}
              >
                <button
                  type="button"
                  className="mn-ph mn-b"
                  aria-label={`Voir ${item.name}`}
                  onClick={() => setModal(item)}
                  style={{
                    display: "block",
                    flex: "none",
                    padding: 0,
                    border: 0,
                    overflow: "hidden",
                    cursor: "pointer",
                    background: "#0B0B0B",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ display: "block", width: "100%", height: "100%", aspectRatio: "1 / 1", objectFit: "cover" }}
                  />
                </button>
                <div
                  className="box-border flex flex-1 flex-col justify-between"
                  style={{ padding: 22, gap: 20 }}
                >
                  <div className="flex flex-col" style={{ gap: 6 }}>
                    <h3
                      className="mn-display m-0"
                      style={{ fontSize: wide ? "clamp(28px, 2.9vw, 42px)" : 22, lineHeight: 1.1 }}
                    >
                      {item.name}
                    </h3>
                    <p className="m-0" style={{ fontSize: 15, lineHeight: "23px", color: wide ? "#DADAD8" : "var(--soft)" }}>
                      {item.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between" style={{ gap: 12 }}>
                    <span className="whitespace-nowrap font-semibold" style={{ fontSize: 20 }}>
                      {priceOf(item)}
                    </span>
                    <button
                      type="button"
                      className="mn-b"
                      aria-label={`Ajouter ${item.name} au panier`}
                      onClick={() => addItem(item)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxSizing: "border-box",
                        minHeight: 44,
                        padding: "0 18px",
                        borderRadius: 22,
                        background: pri,
                        color: prifg,
                        border: 0,
                        fontFamily: "inherit",
                        fontSize: 14,
                        fontWeight: 500,
                        lineHeight: 1.2,
                        cursor: "pointer",
                      }}
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {modal ? (
        <div
          className="fixed inset-0 z-[45] box-border flex items-start justify-center overflow-y-auto"
          style={{ padding: "clamp(16px, 6vw, 90px) 16px", background: "rgba(0,0,0,.6)" }}
          onClick={() => setModal(null)}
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
              src={modal.image}
              alt={modal.name}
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
              <div style={{ fontSize: 15, color: "var(--soft)" }}>{categoryOf(modal)}</div>
              <h2 className="mn-display m-0 text-balance" style={{ fontSize: "clamp(30px, 2.65vw, 38px)", lineHeight: 1, color: "var(--ink)" }}>
                {modal.name}
              </h2>
              <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
                {modal.description}
              </p>
              <div style={{ fontSize: 26, fontWeight: 600 }}>{priceOf(modal)}</div>
              <button
                type="button"
                className="mn-b inline-flex items-center justify-center"
                onClick={() => addItem(modal)}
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
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                Ajouter au panier
              </button>
            </div>
            <span className="absolute" style={{ top: 12, right: 12, display: "inline-flex", borderRadius: 22, background: "var(--bg)" }}>
              <button
                type="button"
                className="mn-b"
                aria-label="Fermer"
                onClick={() => setModal(null)}
                style={{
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
