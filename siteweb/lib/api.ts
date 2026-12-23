import { cookies } from "next/headers";
import type { Booking, Invoice } from "@/lib/salon-types";
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from "@/lib/site-content";

export function apiOrigin() {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3001")
    .replace(/\/$/, "")
    .replace("://localhost", "://127.0.0.1");
}

async function cookieHeader() {
  try {
    const store = await Promise.race([
      cookies(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 200)),
    ]);
    return store?.toString() ?? "";
  } catch {
    return "";
  }
}

export async function apiFetch(path: string, init: RequestInit = {}, opts?: { auth?: boolean }) {
  const url = `${apiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(init.headers);
  if (opts?.auth !== false && !headers.has("cookie")) {
    const cookie = await cookieHeader();
    if (cookie) headers.set("cookie", cookie);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  if (init.signal) {
    if (init.signal.aborted) controller.abort();
    else init.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  try {
    return await fetch(url, { ...init, headers, cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export type CatalogService = {
  id: string;
  name: string;
  duration: string;
  description: string;
  category: string;
  image: string;
  price: number | null;
  priceLabel: string | null;
};

export async function getCatalogServices(): Promise<CatalogService[]> {
  try {
    const res = await apiFetch("/api/catalog/services", {}, { auth: false });
    if (!res.ok) return [];
    const json = (await res.json().catch(() => null)) as unknown;
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

export async function getCatalogService(id: string): Promise<CatalogService | null> {
  try {
    const res = await apiFetch(`/api/catalog/services/${id}`, {}, { auth: false });
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as (CatalogService & { id?: string; name?: string }) | null;
    if (!json?.id || !json.name) return null;
    return json;
  } catch {
    return null;
  }
}

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  images?: string[];
  price: number;
};

export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  try {
    const res = await apiFetch("/api/catalog/products", {}, { auth: false });
    if (!res.ok) return [];
    const json = (await res.json().catch(() => null)) as unknown;
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

export async function getCatalogProduct(id: string): Promise<CatalogProduct | null> {
  try {
    const res = await apiFetch(`/api/catalog/products/${id}`, {}, { auth: false });
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as (CatalogProduct & { id?: string; name?: string }) | null;
    if (!json?.id || !json.name) return null;
    const images = Array.isArray(json.images) && json.images.length
      ? json.images.filter(Boolean).slice(0, 4)
      : json.image
        ? [json.image]
        : [];
    return { ...json, image: images[0] || json.image, images };
  } catch {
    return null;
  }
}

export type CatalogFeedback = {
  reviews: { id: string; createdAt: string; rating: number | null; comment: string; name: string }[];
  average: number;
  count: number;
  myRating: number | null;
};

async function getCatalogFeedback(path: string): Promise<CatalogFeedback> {
  const empty = { reviews: [], average: 0, count: 0, myRating: null };
  let res: Response;
  try {
    res = await apiFetch(path, {}, { auth: false });
  } catch {
    return empty;
  }
  if (!res.ok) return empty;
  const json = (await res.json().catch(() => null)) as {
    reviews?: CatalogFeedback["reviews"];
    average?: number;
    count?: number;
    myRating?: number | null;
  } | null;
  if (!json || !Array.isArray(json.reviews)) return empty;
  return {
    reviews: json.reviews,
    average: Number(json.average) || 0,
    count: Number(json.count) || json.reviews.length,
    myRating: typeof json.myRating === "number" ? json.myRating : null,
  };
}

export function getCatalogProductReviews(id: string) {
  return getCatalogFeedback(`/api/catalog/products/${id}/reviews`);
}

export function getCatalogServiceReviews(id: string) {
  return getCatalogFeedback(`/api/catalog/services/${id}/reviews`);
}

export async function getPublicInvoice(id: string): Promise<Invoice | null> {
  const res = await apiFetch(`/api/invoices/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) return null;
  return (await res.json()) as Invoice;
}

export async function getAdminInvoice(id: string): Promise<{
  invoice: Invoice;
  booking: Booking | null;
} | "unauthorized" | null> {
  const res = await apiFetch(`/api/admin/invoices/${id}`);
  if (res.status === 401) return "unauthorized";
  if (res.status === 404) return null;
  if (!res.ok) return null;
  return (await res.json()) as { invoice: Invoice; booking: Booking | null };
}

export async function settlePaytech(invoiceId: string) {
  const query = new URLSearchParams({ invoice: invoiceId });
  await apiFetch(`/api/paytech/status?${query.toString()}`);
}

export type PaytechStatus = {
  paid: boolean;
  invoiceId?: string;
  kind?: string;
  booking?: { dateLabel: string; time: string; serviceName: string; place: string };
};

export async function settlePaytechPending(pendingId: string): Promise<PaytechStatus> {
  const query = new URLSearchParams({ pending: pendingId });
  const res = await apiFetch(`/api/paytech/status?${query.toString()}`);
  if (!res.ok) return { paid: false };
  const json = (await res.json().catch(() => null)) as PaytechStatus | null;
  return {
    paid: json?.paid === true,
    invoiceId: json?.invoiceId,
    kind: json?.kind,
    booking: json?.booking,
  };
}

export async function getSiteContent() {
  try {
    const res = await apiFetch("/api/catalog/site-content", {}, { auth: false });
    if (!res.ok) return DEFAULT_SITE_CONTENT;
    const json = await res.json().catch(() => null);
    const raw =
      json && typeof json === "object" && "content" in json && (json as { content?: unknown }).content !== undefined
        ? (json as { content: unknown }).content
        : json;
    return mergeSiteContent(raw);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}
