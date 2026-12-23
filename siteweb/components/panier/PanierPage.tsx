"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart, CART_MAX_QTY } from "@/components/CartProvider";
import { useTheme } from "@/components/ThemeProvider";
import { products as mockProducts } from "@/lib/data";
import { parseFcfa } from "@/lib/money";
import type { CartProduct } from "@/lib/cart";

const PAYS = ["Wave", "Orange Money", "Free Money"] as const;

const pagePad = {
  paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
  paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
} as const;

const cta = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  boxSizing: "border-box" as const,
  minHeight: 52,
  padding: "0 26px",
  borderRadius: 22,
  fontFamily: "inherit",
  fontSize: 16,
  fontWeight: 500,
  lineHeight: 1.2,
  textDecoration: "none",
  cursor: "pointer",
};

function money(n: number) {
  return `${String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0F`;
}

export default function PanierPage() {
  const { dark } = useTheme();
  const { items, count, total, add, setQty, remove } = useCart();
  const [pay, setPay] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    fetch("/api/compte/session", { cache: "no-store", credentials: "include" })
      .then((res) => res.json())
      .then((json: { membership?: { planName?: string } | null }) => {
        const name = (json.membership?.planName || "").toLowerCase();
        setPct(name.includes("nation") ? 20 : name.includes("club") ? 12 : name.includes("essentiel") ? 10 : name.includes("signature") ? 15 : 0);
      })
      .catch(() => undefined);
  }, []);

  const off = pct > 0 ? Math.round((total * pct) / 100) : 0;
  const payable = Math.max(0, total - off);
  const pts = Math.floor(payable / 1000);
  const ids = useMemo(() => new Set(items.map((item) => item.id)), [items]);
  const more = mockProducts.filter((item) => !ids.has(item.id));

  function catalog(id: string) {
    return mockProducts.find((item) => item.id === id);
  }

  function addProduct(product: (typeof mockProducts)[number]) {
    const row: CartProduct = {
      id: product.id,
      name: product.name,
      price: parseFcfa(product.price),
      image: product.image,
    };
    add(row, 1, { openCart: false });
  }

  return (
    <main className="mn-page" data-theme={dark ? "nuit" : "jour"} style={{ paddingTop: 76, background: "var(--bg)" }}>
      {items.length === 0 ? (
        <section
          className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
          style={{ ...pagePad, paddingTop: "clamp(40px, 5vw, 72px)", paddingBottom: "clamp(40px, 4.6vw, 66px)", gap: "clamp(28px, 3.4vw, 48px)" }}
        >
          <h1 className="mn-display m-0" style={{ fontSize: "clamp(36px, 5vw, 72px)", lineHeight: 1, color: "var(--ink)" }}>
            Votre panier
          </h1>
          <div
            className="flex flex-wrap items-center justify-between"
            style={{
              boxSizing: "border-box",
              padding: "clamp(28px, 4.4vw, 64px)",
              borderRadius: 40,
              background: "var(--tile)",
              gap: 24,
            }}
          >
            <div>
              <h2 className="m-0" style={{ marginBottom: 8, fontSize: 26, lineHeight: "34px", fontWeight: 600 }}>
                Votre panier est vide
              </h2>
              <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
                Pommades, huiles, shampoings : tout se récupère au salon.
              </p>
            </div>
            <Link
              href="/boutique"
              className="mn-b"
              style={{ ...cta, background: "var(--pri)", color: "var(--prifg)", border: 0 }}
            >
              Voir la boutique
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section
            className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
            style={{ ...pagePad, paddingTop: "clamp(40px, 5vw, 72px)", paddingBottom: "clamp(40px, 4.6vw, 66px)", gap: "clamp(28px, 3.4vw, 48px)" }}
          >
            <div className="flex flex-wrap items-end justify-between" style={{ gap: "16px 40px" }}>
              <h1 className="mn-display m-0" style={{ fontSize: "clamp(36px, 5vw, 72px)", lineHeight: 1, color: "var(--ink)" }}>
                Votre panier
              </h1>
              <div style={{ fontSize: 18, lineHeight: "28px", color: "var(--soft)" }}>
                {count} article{count > 1 ? "s" : ""}
              </div>
            </div>

            <div className="flex flex-wrap items-start" style={{ gap: 24 }}>
              <div className="flex min-w-0 flex-col" style={{ flex: "999 1 620px", gap: 14 }}>
                {items.map((item) => {
                  const meta = catalog(item.id);
                  return (
                    <article
                      key={item.id}
                      className="flex flex-wrap items-center"
                      style={{
                        boxSizing: "border-box",
                        padding: 16,
                        borderRadius: 34,
                        background: "var(--tile)",
                        color: "var(--ink)",
                        gap: "16px 24px",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image || meta?.image}
                        alt={item.name}
                        style={{ display: "block", width: 136, height: 136, objectFit: "cover", borderRadius: 24 }}
                      />
                      <div className="flex min-w-0 flex-col" style={{ flex: "1 1 200px", gap: 6 }}>
                        <div style={{ fontSize: 14, color: "var(--soft)" }}>{meta?.category || meta?.tag || ""}</div>
                        <h2 className="mn-display m-0" style={{ fontSize: 26, lineHeight: 1.1 }}>
                          {item.name}
                        </h2>
                        <p className="m-0" style={{ fontSize: 15, lineHeight: "23px", color: "var(--soft)" }}>
                          {meta?.description || ""}
                        </p>
                      </div>
                      <div
                        className="flex items-center justify-between"
                        style={{ flex: "1 1 230px", maxWidth: 330, gap: 14 }}
                      >
                        <div
                          className="flex items-center"
                          style={{ gap: 4, padding: 4, borderRadius: 28, border: "1px solid var(--line)" }}
                        >
                          <button
                            type="button"
                            aria-label={`Retirer un ${item.name}`}
                            onClick={() => (item.qty <= 1 ? remove(item.id) : setQty(item.id, item.qty - 1))}
                            style={{
                              width: 44,
                              height: 44,
                              padding: 0,
                              border: 0,
                              borderRadius: 22,
                              background: "var(--bg)",
                              color: "var(--ink)",
                              fontFamily: "inherit",
                              fontSize: 20,
                              lineHeight: 1,
                              cursor: "pointer",
                            }}
                          >
                            −
                          </button>
                          <span style={{ minWidth: 28, textAlign: "center", fontSize: 17, fontWeight: 600 }}>{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Ajouter un ${item.name}`}
                            disabled={item.qty >= CART_MAX_QTY}
                            onClick={() => setQty(item.id, item.qty + 1)}
                            style={{
                              width: 44,
                              height: 44,
                              padding: 0,
                              border: 0,
                              borderRadius: 22,
                              background: "var(--bg)",
                              color: "var(--ink)",
                              fontFamily: "inherit",
                              fontSize: 20,
                              lineHeight: 1,
                              cursor: "pointer",
                            }}
                          >
                            +
                          </button>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 21, lineHeight: "28px", fontWeight: 600, whiteSpace: "nowrap" }}>
                            {money(item.price * item.qty)}
                          </div>
                          <div style={{ fontSize: 13, lineHeight: "19px", color: "var(--soft)", whiteSpace: "nowrap" }}>
                            {money(item.price)} / u
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="mn-b inline-flex items-center justify-center"
                        aria-label={`Supprimer ${item.name} du panier`}
                        onClick={() => remove(item.id)}
                        style={{
                          width: 44,
                          height: 44,
                          padding: 0,
                          border: 0,
                          borderRadius: 22,
                          background: "var(--bg)",
                          color: "var(--ink)",
                          marginRight: 6,
                          cursor: "pointer",
                        }}
                      >
                        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 10.5v5.5M13.8 10.5v5.5" />
                        </svg>
                      </button>
                    </article>
                  );
                })}
                <div style={{ paddingTop: 8 }}>
                  <Link
                    href="/boutique"
                    className="mn-b"
                    style={{ ...cta, border: "1px solid var(--ink)", color: "var(--ink)", background: "transparent" }}
                  >
                    Continuer mes achats
                  </Link>
                </div>
              </div>

              <aside
                aria-label="Récapitulatif"
                className="min-w-0"
                style={{
                  flex: "1 1 360px",
                  boxSizing: "border-box",
                  padding: "clamp(24px, 2.4vw, 34px)",
                  borderRadius: 40,
                  background: "#0B0B0B",
                  color: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  gap: 22,
                }}
              >
                <h2 className="mn-display m-0" style={{ fontSize: 30, lineHeight: 1.1, color: "#FFFFFF" }}>
                  Récapitulatif
                </h2>
                <div>
                  <div className="flex justify-between" style={{ gap: 20, padding: "15px 0", borderBottom: "1px solid #2F2F2F", fontSize: 16, lineHeight: "24px" }}>
                    <span style={{ color: "#C9C9C9" }}>Articles</span>
                    <span style={{ textAlign: "right", fontWeight: 500 }}>{count}</span>
                  </div>
                  {off > 0 ? (
                    <div className="flex justify-between" style={{ gap: 20, padding: "15px 0", borderBottom: "1px solid #2F2F2F", fontSize: 16, lineHeight: "24px" }}>
                      <span style={{ color: "#C9C9C9" }}>Remise abonné {pct}%</span>
                      <span style={{ textAlign: "right", fontWeight: 500, color: "#E3BC49" }}>−{money(off)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between" style={{ gap: 20, padding: "15px 0", borderBottom: "1px solid #2F2F2F", fontSize: 16, lineHeight: "24px" }}>
                    <span style={{ color: "#C9C9C9" }}>Retrait</span>
                    <span style={{ textAlign: "right", fontWeight: 500 }}>Salon Nord Foire</span>
                  </div>
                  <div className="flex justify-between" style={{ gap: 20, padding: "15px 0", borderBottom: "1px solid #2F2F2F", fontSize: 16, lineHeight: "24px" }}>
                    <span style={{ color: "#C9C9C9" }}>Points gagnés</span>
                    <span style={{ textAlign: "right", fontWeight: 500, color: "#E3BC49" }}>+{pts}</span>
                  </div>
                </div>
                <div className="flex items-baseline justify-between" style={{ gap: 16 }}>
                  <span style={{ fontSize: 18 }}>Total</span>
                  <span style={{ fontSize: 38, lineHeight: 1.15, fontWeight: 600, whiteSpace: "nowrap" }}>{money(payable)}</span>
                </div>
                <div className="flex flex-col" style={{ gap: 12 }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>Payer avec</div>
                  <div role="group" aria-label="Moyen de paiement" className="flex flex-wrap" style={{ gap: 8 }}>
                    {PAYS.map((label, i) => {
                      const on = i === pay;
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setPay(i)}
                          style={{
                            flex: "1 1 80px",
                            minHeight: 52,
                            padding: "0 6px",
                            borderRadius: 22,
                            border: `2px solid ${on ? "#FFFFFF" : "#3A3A3A"}`,
                            background: "#0B0B0B",
                            color: "#FFFFFF",
                            fontFamily: "inherit",
                            fontSize: 14,
                            fontWeight: 500,
                            cursor: "pointer",
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Link
                  href="/boutique/commander"
                  className="mn-gold-cta mn-b"
                  style={{
                    ...cta,
                    width: "100%",
                    minHeight: 56,
                    border: 0,
                    boxShadow: "inset 0 1px 0 rgba(255,246,214,.75)",
                  }}
                >
                  Payer {money(payable)}
                </Link>
              </aside>
            </div>
          </section>

          {more.length > 0 ? (
            <section
              className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
              style={{ ...pagePad, paddingBottom: "clamp(40px, 4.6vw, 66px)", gap: 24 }}
            >
              <h2 className="mn-display m-0" style={{ fontSize: "clamp(28px, 2.8vw, 40px)", lineHeight: 1.1 }}>
                À ajouter aussi
              </h2>
              <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(330px, 100%), 1fr))", gap: 16 }}>
                {more.map((product) => (
                  <article
                    key={product.id}
                    className="flex min-w-0 items-center"
                    style={{ boxSizing: "border-box", padding: 12, borderRadius: 30, border: "1px solid var(--line)", gap: 16 }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.image} alt={product.name} style={{ display: "block", width: 92, height: 92, objectFit: "cover", borderRadius: 20 }} />
                    <div className="min-w-0" style={{ flex: 1 }}>
                      <h3 className="m-0" style={{ fontSize: 17, lineHeight: "24px", fontWeight: 600 }}>
                        {product.name}
                      </h3>
                      <div style={{ fontSize: 16, lineHeight: "24px", color: "var(--soft)" }}>{product.price}</div>
                    </div>
                    <button
                      type="button"
                      className="mn-b"
                      aria-label={`Ajouter ${product.name} au panier`}
                      onClick={() => addProduct(product)}
                      style={{
                        ...cta,
                        minHeight: 46,
                        padding: "0 18px",
                        fontSize: 15,
                        background: "var(--pri)",
                        color: "var(--prifg)",
                        border: 0,
                      }}
                    >
                      Ajouter
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
