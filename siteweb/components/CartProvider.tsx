"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CART_MAX_QTY,
  type CartItem,
  type CartProduct,
  cartCount,
  cartTotal,
  clampCartQty,
  readCart,
  writeCart,
} from "@/lib/cart";

type CartToast = { name: string; image: string; key: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (product: CartProduct, qty?: number, opts?: { openCart?: boolean; toast?: boolean }) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<CartToast | null>(null);

  useEffect(() => {
    setItems(readCart());
    setReady(true);
  }, []);

  useEffect(() => {
    setOpen(false);
    setToast(null);
  }, [pathname]);

  useEffect(() => {
    if (ready) writeCart(items);
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: cartCount(items),
      total: cartTotal(items),
      open,
      setOpen,
      add(product, qty = 1, opts) {
        const extra = clampCartQty(qty);
        setItems((current) => {
          const found = current.find((item) => item.id === product.id);
          if (found) {
            return current.map((item) =>
              item.id === product.id ? { ...item, qty: clampCartQty(item.qty + extra) } : item,
            );
          }
          return [...current, { ...product, qty: extra }];
        });
        if (opts?.openCart) setOpen(true);
        if (opts?.toast !== false) {
          setToast({ name: product.name, image: product.image, key: Date.now() });
        }
      },
      setQty(id, qty) {
        const next = clampCartQty(qty);
        setItems((current) => current.map((item) => (item.id === id ? { ...item, qty: next } : item)));
      },
      remove(id) {
        setItems((current) => current.filter((item) => item.id !== id));
      },
      clear() {
        setItems([]);
      },
    }),
    [items, open],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          key={toast.key}
          role="status"
          className="pointer-events-none fixed bottom-6 left-4 right-4 z-[80] flex justify-center"
        >
          <div
            className="mn-cart-toast pointer-events-auto box-border flex w-[min(560px,100%)] items-center"
            style={{
              padding: "10px 10px 10px 12px",
              borderRadius: 999,
              border: "1px solid #D6AB2B",
              background: "#0B0B0B",
              color: "#FFFFFF",
              boxShadow: "0 18px 44px rgba(0,0,0,.35)",
              gap: 14,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={toast.image}
              alt=""
              style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 18, flex: "none" }}
            />
            <span className="min-w-0 flex-1" style={{ fontSize: 16, lineHeight: "22px" }}>
              <strong className="block" style={{ fontWeight: 600 }}>
                {toast.name}
              </strong>
              <span style={{ fontWeight: 400 }}>Ajouté au panier</span>
            </span>
            <Link
              href="/panier"
              className="mn-gold-cta mn-b inline-flex shrink-0 items-center justify-center"
              onClick={() => setToast(null)}
              style={{
                minHeight: 48,
                padding: "0 22px",
                borderRadius: 999,
                border: 0,
                fontFamily: "inherit",
                fontSize: 15,
                fontWeight: 500,
                lineHeight: 1.2,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Voir le panier
            </Link>
          </div>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export { CART_MAX_QTY };
