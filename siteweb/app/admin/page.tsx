"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GroupedBars, HorizontalBars, VerticalBars } from "@/components/admin/AdminCharts";
import type { Booking, Invoice, Membership, Payment, PublicClient } from "@/lib/salon-types";
import { PAYMENT_METHODS, formatFcfa, monthKey, todayIso } from "@/lib/money";

const DAY_LABELS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const MONTH_LABELS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function shiftIso(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, (d || 1) + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function lastDays(count: number) {
  const today = todayIso();
  return Array.from({ length: count }, (_, i) => shiftIso(today, -(count - 1 - i)));
}

function lastMonths(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
}

function weekdayLabel(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return DAY_LABELS[new Date(y, (m || 1) - 1, d || 1).getDay()];
}

function monthLabel(key: string) {
  const month = Number(key.slice(5, 7)) - 1;
  return MONTH_LABELS[month] || key;
}

const card: CSSProperties = {
  boxSizing: "border-box",
  padding: 28,
  borderRadius: 34,
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<PublicClient[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [expenses, setExpenses] = useState<{ dateIso: string; amount: number }[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/salon", { cache: "no-store" });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const json = (await res.json()) as {
      bookings?: Booking[];
      invoices?: Invoice[];
      payments?: Payment[];
      expenses?: { dateIso: string; amount: number }[];
      clients?: PublicClient[];
      memberships?: Membership[];
      error?: string;
    };
    if (!res.ok) {
      setError(json.error || "Chargement impossible.");
      return;
    }
    setBookings(json.bookings || []);
    setInvoices(json.invoices || []);
    setPayments(json.payments || []);
    setClients(json.clients || []);
    setMemberships(json.memberships || []);
    setExpenses(json.expenses || []);
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const today = todayIso();
  const month = today.slice(0, 7);
  const weekEnd = shiftIso(today, 6);

  const paid = useMemo(() => payments.filter((item) => item.status === "completed"), [payments]);
  const liveBookings = useMemo(() => bookings.filter((item) => item.status !== "annule"), [bookings]);

  const caJour = paid.filter((item) => item.createdAt.slice(0, 10) === today).reduce((sum, item) => sum + item.amount, 0);
  const caMois = paid.filter((item) => monthKey(item.createdAt) === month).reduce((sum, item) => sum + item.amount, 0);
  const rdvToday = liveBookings.filter((item) => item.dateIso === today).length;
  const rdvNouveaux = bookings.filter((item) => item.status === "nouveau").length;
  const unpaidInvoices = invoices.filter((item) => item.status === "envoyee" || item.status === "brouillon");
  const impayes = unpaidInvoices.reduce((sum, item) => sum + item.amount, 0);
  const abos = memberships.filter((item) => item.status === "actif").length;

  const days7 = lastDays(7);
  const ca7 = days7.map((iso) => ({
    label: weekdayLabel(iso),
    value: paid.filter((item) => item.createdAt.slice(0, 10) === iso).reduce((sum, item) => sum + item.amount, 0),
  }));
  const rdv14 = Array.from({ length: 14 }, (_, i) => shiftIso(today, i - 6)).map((iso) => ({
    label: iso.slice(8),
    value: liveBookings.filter((item) => item.dateIso === iso).length,
  }));
  const months6 = lastMonths(6);
  const caCharges = months6.map((key) => ({
    label: monthLabel(key),
    a: paid.filter((item) => monthKey(item.createdAt) === key).reduce((sum, item) => sum + item.amount, 0),
    b: expenses.filter((item) => monthKey(item.dateIso) === key).reduce((sum, item) => sum + item.amount, 0),
  }));
  const methods = PAYMENT_METHODS.map((method) => ({
    label: method.label,
    value: paid.filter((item) => item.method === method.id).reduce((sum, item) => sum + item.amount, 0),
  })).filter((item) => item.value > 0);

  const upcoming = liveBookings
    .filter((item) => item.dateIso >= today && item.dateIso <= weekEnd)
    .sort((a, b) => `${a.dateIso}${a.time}`.localeCompare(`${b.dateIso}${b.time}`))
    .slice(0, 6);

  const kpis = [
    { k: "CA du jour", v: formatFcfa(caJour), href: "/admin/compta", tone: "ink" as const },
    { k: "CA du mois", v: formatFcfa(caMois), href: "/admin/compta", tone: "stage" as const },
    { k: "RDV aujourd'hui", v: String(rdvToday), href: "/admin/agenda", tone: "tile" as const },
    { k: "Impayés", v: formatFcfa(impayes), href: "/admin/factures", tone: "bg" as const },
    { k: "Nouveaux RDV", v: String(rdvNouveaux), href: "/admin/agenda", tone: "tile" as const },
    { k: "Abonnements", v: String(abos), href: "/admin/abonnements", tone: "stage" as const },
    { k: "Clients", v: String(clients.length), href: "/admin/clients", tone: "bg" as const },
  ];

  const tones: Record<(typeof kpis)[number]["tone"], CSSProperties> = {
    ink: { background: "#0B0B0B", color: "#FFFFFF" },
    stage: { background: "var(--stage)", color: "var(--ink)" },
    tile: { background: "var(--tile)", color: "var(--ink)" },
    bg: { background: "var(--bg)", color: "var(--ink)", border: "1px solid var(--line)" },
  };

  return (
    <main className="mx-auto w-full max-w-[1180px] px-5 py-10 sm:px-8">
      <h1
        className="mn-display m-0 text-balance"
        style={{ fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 1, color: "var(--ink)" }}
      >
        Tableau de bord
      </h1>
      <p className="mt-3 m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
        Nord Foire · recettes, rendez-vous et encaissements.
      </p>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      <div className="mt-10 flex flex-wrap" style={{ gap: 20 }}>
        {kpis.map((item) => (
          <Link
            key={item.k}
            href={item.href}
            className={item.tone === "ink" ? "mn-admin-hero" : undefined}
            style={{
              ...card,
              ...tones[item.tone],
              flex: "1 1 220px",
              minWidth: 0,
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <p className="m-0" style={{ fontSize: 15, fontWeight: 600, opacity: item.tone === "ink" ? 0.72 : 1 }}>
              {item.k}
            </p>
            <p className="mn-display m-0" style={{ fontSize: "clamp(28px, 3vw, 40px)", lineHeight: 1 }}>
              {item.v}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div className="mb-6 flex items-end justify-between gap-3">
            <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
              Recettes · 7 jours
            </h2>
            <p className="m-0 text-sm" style={{ color: "var(--soft)" }}>
              {formatFcfa(ca7.reduce((sum, item) => sum + item.value, 0))}
            </p>
          </div>
          <VerticalBars items={ca7} formatTip={formatFcfa} />
        </section>

        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div className="mb-6 flex items-end justify-between gap-3">
            <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
              RDV · 14 jours
            </h2>
            <p className="m-0 text-sm" style={{ color: "var(--soft)" }}>
              {rdv14.reduce((sum, item) => sum + item.value, 0)} passages
            </p>
          </div>
          <VerticalBars items={rdv14} />
        </section>

        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div className="mb-2 flex items-end justify-between gap-3">
            <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
              Recettes / charges
            </h2>
            <p className="m-0 text-sm" style={{ color: "var(--soft)" }}>
              6 mois
            </p>
          </div>
          <p className="mb-5 flex gap-4 text-sm" style={{ color: "var(--soft)" }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: "var(--ink)" }} /> Recettes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: "#D6AB2B" }} /> Charges
            </span>
          </p>
          <GroupedBars items={caCharges} formatTip={(n, kind) => `${kind === "a" ? "Recettes" : "Charges"} · ${formatFcfa(n)}`} />
        </section>

        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <h2 className="mb-6 m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
            Moyens de paiement
          </h2>
          {methods.length === 0 ? (
            <p className="m-0 text-sm" style={{ color: "var(--soft)" }}>
              Aucun encaissement pour le moment.
            </p>
          ) : (
            <HorizontalBars items={methods} formatValue={formatFcfa} />
          )}
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
              Prochaine semaine
            </h2>
            <Link href="/admin/agenda" className="text-sm" style={{ color: "var(--soft)", textDecoration: "none" }}>
              Agenda
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-4 m-0 text-sm" style={{ color: "var(--soft)" }}>
              Aucun rendez-vous à venir.
            </p>
          ) : (
            <ul className="mt-2 divide-y">
              {upcoming.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="m-0 truncate" style={{ fontWeight: 600 }}>
                      {item.name}
                    </p>
                    <p className="m-0" style={{ color: "var(--soft)" }}>
                      {item.dateIso === today ? "Aujourd’hui" : item.dateLabel} · {item.time} · {item.serviceName}
                    </p>
                  </div>
                  <span className="shrink-0">{formatFcfa(item.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section style={{ ...card, background: "var(--bg)", border: "1px solid var(--line)" }}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
              À encaisser
            </h2>
            <Link href="/admin/factures" className="text-sm" style={{ color: "var(--soft)", textDecoration: "none" }}>
              Factures
            </Link>
          </div>
          {unpaidInvoices.length === 0 ? (
            <p className="mt-4 m-0 text-sm" style={{ color: "var(--soft)" }}>
              Rien en attente.
            </p>
          ) : (
            <ul className="mt-2 divide-y">
              {unpaidInvoices.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/factures/${item.id}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate" style={{ fontWeight: 600 }}>
                        {item.number} · {item.clientName}
                      </p>
                      <p className="m-0" style={{ color: "var(--soft)" }}>
                        {item.items.map((line) => line.name).join(", ") || "Facture"}
                      </p>
                    </div>
                    <span className="shrink-0">{formatFcfa(item.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
