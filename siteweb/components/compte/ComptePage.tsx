"use client";

import { FormEvent, useCallback, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import SocialLogin from "@/components/SocialLogin";
import { people } from "@/lib/assets";
import { MEMBERSHIP_PLANS, membershipMoney } from "@/components/membership/MembershipDeck";
import { formatFcfa, invoiceTotal, methodLabel } from "@/lib/money";
import type { Booking, BookingStatus, Invoice, LoyaltyEvent, Membership, PublicClient } from "@/lib/salon-types";

type Dashboard = {
  client: PublicClient;
  membership: Membership | null;
  loyalty: LoyaltyEvent[];
  bookings: Booking[];
  invoices: Invoice[];
  redeemPoints: number;
  redeemFcfa: number;
};

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/compte";
  }
  return value;
}

function look(on: boolean) {
  return on
    ? { background: "var(--pri)", color: "var(--prifg)", border: "1px solid #D6AB2B" }
    : { background: "transparent", color: "var(--ink)", border: "1px solid var(--line)" };
}

const field: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  height: 54,
  padding: "0 16px",
  borderRadius: 22,
  border: "1px solid #8A8A8A",
  background: "var(--bg)",
  color: "var(--ink)",
  fontFamily: "inherit",
  fontSize: 16,
};

const cta: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  boxSizing: "border-box",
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

const pagePad = {
  paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
  paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
} as const;

function dateFr(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

const BOOKING_LABEL: Record<BookingStatus, string> = {
  nouveau: "En attente",
  confirme: "Confirmé",
  termine: "Terminé",
  annule: "Annulé",
};

function bookingStamp(item: Booking) {
  const day = (item.dateIso || "").slice(0, 10);
  const time = (item.time || "99:99").padStart(5, "0");
  return `${day}T${time}`;
}

function soonest(list: Booking[]) {
  return [...list].sort((a, b) => bookingStamp(a).localeCompare(bookingStamp(b)));
}

export default function ComptePage() {
  const { dark } = useTheme();
  const router = useRouter();
  const search = useSearchParams();
  const next = safeNext(search.get("next"));
  const from = search.get("from");
  const phonePrefill = search.get("phone") || "";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [status, setStatus] = useState<"boot" | "guest" | "in">("guest");
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState("");
  const [bill, setBill] = useState<Invoice | null>(null);

  const loadMe = useCallback(async () => {
    const res = await fetch("/api/compte/me", { cache: "no-store", credentials: "include" });
    if (res.status === 401) {
      setStatus("guest");
      setData(null);
      return;
    }
    const json = (await res.json()) as Dashboard & { error?: string };
    if (!res.ok) {
      setError(json.error || "Chargement impossible.");
      setStatus("guest");
      return;
    }
    setData(json);
    setStatus("in");
  }, []);

  useEffect(() => {
    let live = true;
    fetch("/api/compte/session", { cache: "no-store", credentials: "include" })
      .then((res) => res.json())
      .then((json: { name?: string; id?: string }) => {
        if (!live) return;
        if (json.id || json.name) {
          void loadMe();
          return;
        }
        setStatus("guest");
      })
      .catch(() => {
        if (live) setStatus("guest");
      });
    return () => {
      live = false;
    };
  }, [loadMe]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone") || "").trim();
    const password = String(form.get("password") || "").trim();
    const name = String(form.get("name") || "").trim();
    setError("");
    setSending(true);
    try {
      const res = await fetch(mode === "register" ? "/api/compte/register" : "/api/compte/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(mode === "register" ? { name, phone, password } : { phone, password }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Connexion impossible.");
        return;
      }
      if (next !== "/compte") {
        router.replace(next);
        router.refresh();
        return;
      }
      await loadMe();
    } catch {
      setError("Connexion interrompue. Réessaie.");
    } finally {
      setSending(false);
    }
  }

  async function logout() {
    await fetch("/api/compte/logout", { method: "POST", credentials: "include" });
    setData(null);
    setStatus("guest");
    router.refresh();
  }

  async function cancelBooking(booking: Booking) {
    if (!window.confirm("Annuler ce rendez-vous ?")) return;
    setBusy(`cancel-${booking.id}`);
    setError("");
    try {
      const res = await fetch(`/api/compte/bookings/${booking.id}/cancel`, { method: "POST", credentials: "include" });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Annulation impossible.");
        return;
      }
      await loadMe();
    } finally {
      setBusy("");
    }
  }

  const intro =
    from === "rdv"
      ? "Connecte-toi pour confirmer ton rendez-vous. Tes RDV sont rattachés à ce numéro."
      : from === "commande"
        ? "Connecte-toi pour confirmer ta commande. Tes achats sont rattachés à ce numéro."
        : from === "abonnement"
          ? "Connecte-toi pour confirmer ton abonnement. Il est rattaché à ce numéro."
          : "Points de fidélité, abonnements, rendez-vous et achats au même endroit.";

  const neu = mode === "register";
  const one = look(!neu);
  const two = look(neu);

  return (
    <main className="mn-page" data-theme={dark ? "nuit" : "jour"} style={{ paddingTop: 76, background: "var(--bg)" }}>
      {status !== "in" ? (
        <section
          style={{
            boxSizing: "border-box",
            width: "calc(min(100%, 1440px) - 2 * clamp(8px, calc(10vw - 44px), 100px))",
            margin: "12px auto",
            padding: "clamp(16px, 4.4vw, 64px) clamp(10px, 2.8vw, 40px)",
            borderRadius: "clamp(28px, 3.2vw, 46px)",
            background: "var(--stage)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          {status === "boot" ? <div style={{ minHeight: 520 }} /> : (
            <div
              style={{
                width: "100%",
                maxWidth: 1120,
                boxSizing: "border-box",
                padding: "clamp(10px, 1.1vw, 16px)",
                borderRadius: "clamp(34px, 3.4vw, 48px)",
                background: "var(--bg)",
                color: "var(--ink)",
                boxShadow: "0 24px 60px rgba(0,0,0,.12)",
                display: "flex",
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  flex: "1 1 340px",
                  minWidth: 0,
                  minHeight: 260,
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 34,
                  background: "#0B0B0B",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={people.cut}
                  alt="Finitions devant le miroir"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "78% 50%",
                    borderRadius: 12,
                  }}
                />
              </div>
              <form
                onSubmit={onSubmit}
                style={{
                  flex: "1 1 380px",
                  minWidth: 0,
                  boxSizing: "border-box",
                  padding: "clamp(28px, 3.6vw, 52px) clamp(14px, 4.2vw, 60px)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 22,
                }}
              >
                <h1
                  className="mn-display m-0 text-balance"
                  style={{ fontSize: "clamp(30px, 3.05vw, 44px)", lineHeight: 1, color: "var(--ink)" }}
                >
                  {neu ? "Bienvenue." : "Connexion"}
                </h1>
                <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
                  {intro}
                </p>
                <div className="flex" style={{ gap: 8 }}>
                  <button
                    type="button"
                    aria-pressed={!neu}
                    className="mn-b"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    style={{
                      flex: 1,
                      minHeight: 48,
                      borderRadius: 22,
                      fontFamily: "inherit",
                      fontSize: 15,
                      fontWeight: 500,
                      cursor: "pointer",
                      ...one,
                    }}
                  >
                    J’ai un compte
                  </button>
                  <button
                    type="button"
                    aria-pressed={neu}
                    className="mn-b"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                    style={{
                      flex: 1,
                      minHeight: 48,
                      borderRadius: 22,
                      fontFamily: "inherit",
                      fontSize: 15,
                      fontWeight: 500,
                      cursor: "pointer",
                      ...two,
                    }}
                  >
                    Nouveau
                  </button>
                </div>
                {neu ? (
                  <label className="flex flex-col" style={{ gap: 8, fontSize: 15, fontWeight: 500 }}>
                    Nom
                    <input name="name" type="text" autoComplete="given-name" required style={field} />
                  </label>
                ) : null}
                <label className="flex flex-col" style={{ gap: 8, fontSize: 15, fontWeight: 500 }}>
                  Téléphone
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    defaultValue={phonePrefill}
                    placeholder="77 123 45 67"
                    style={field}
                  />
                </label>
                <label className="flex flex-col" style={{ gap: 8, fontSize: 15, fontWeight: 500 }}>
                  Mot de passe
                  <input
                    name="password"
                    type="password"
                    autoComplete={neu ? "new-password" : "current-password"}
                    required
                    minLength={neu ? 8 : 1}
                    style={field}
                  />
                </label>
                {error ? <p className="m-0" style={{ fontSize: 14, lineHeight: "22px", color: "#C43A3A" }}>{error}</p> : null}
                <button
                  className="mn-b"
                  type="submit"
                  disabled={sending}
                  style={{
                    ...cta,
                    width: "100%",
                    background: "var(--pri)",
                    color: "var(--prifg)",
                    border: 0,
                  }}
                >
                  {sending ? "Un instant…" : "Confirmer"}
                </button>
                <SocialLogin
                  variant="row"
                  next={next}
                  onError={setError}
                  onBusy={setSending}
                  onSuccess={() => {
                    if (next !== "/compte") {
                      router.replace(next);
                      router.refresh();
                      return;
                    }
                    void loadMe();
                  }}
                />
                <p className="m-0" style={{ fontSize: 14, lineHeight: "22px", color: "var(--soft)" }}>
                  1 000 F payés = 1 point. 10 points = 1 000 F de crédit salon.
                </p>
              </form>
            </div>
          )}
        </section>
      ) : data ? (
        <DashboardView
          data={data}
          error={error}
          busy={busy}
          onLogout={() => void logout()}
          onCancel={cancelBooking}
          onOpenBill={setBill}
        />
      ) : null}

      {bill ? <ReceiptDialog invoice={bill} onClose={() => setBill(null)} /> : null}
    </main>
  );
}

function DashboardView({
  data,
  error,
  busy,
  onLogout,
  onCancel,
  onOpenBill,
}: {
  data: Dashboard;
  error: string;
  busy: string;
  onLogout: () => void;
  onCancel: (booking: Booking) => void;
  onOpenBill: (invoice: Invoice) => void;
}) {
  const [rdvOpen, setRdvOpen] = useState(false);
  const { client, membership } = data;
  const plan = MEMBERSHIP_PLANS.find((item) => item.id === membership?.planId);
  const upcoming = soonest(
    (data.bookings || []).filter((item) => item.status === "nouveau" || item.status === "confirme"),
  );
  const nextRdv = upcoming[0] ?? null;
  const orders = (data.invoices || []).filter((item) => item.status === "payee");
  const creditPts = Math.floor((client.points || 0) / 10) * 1000;
  const credit = formatFcfa(client.creditFcfa || creditPts);
  const card: CSSProperties = {
    flex: "1 1 320px",
    minWidth: 0,
    boxSizing: "border-box",
    padding: 28,
    borderRadius: 34,
    display: "flex",
    flexDirection: "column",
    gap: 18,
  };

  return (
    <div
      className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
      style={{ ...pagePad, paddingTop: "clamp(48px, 6vw, 88px)", paddingBottom: "clamp(40px, 4.6vw, 66px)", gap: 40 }}
    >
      <div className="flex flex-wrap items-end justify-between" style={{ gap: 24 }}>
        <h1
          className="mn-display m-0 text-balance"
          style={{ fontSize: "clamp(36px, 5vw, 72px)", lineHeight: 1, color: "var(--ink)" }}
        >
          Mon compte
        </h1>
        <button
          className="mn-b"
          type="button"
          onClick={onLogout}
          style={{
            ...cta,
            background: "transparent",
            color: "var(--ink)",
            border: "1px solid var(--ink)",
          }}
        >
          Se déconnecter
        </button>
      </div>

      {error ? <p className="m-0" style={{ fontSize: 15, color: "#C43A3A" }}>{error}</p> : null}

      <div className="flex flex-wrap items-stretch" style={{ gap: 24 }}>
        <div style={{ ...card, background: "#0B0B0B", color: "#FFFFFF" }}>
          <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
            Points de fidélité
          </h2>
          <div className="mn-display" style={{ flex: 1, fontSize: 76, lineHeight: 1, color: "#E3BC49" }}>
            {client.points || 0}
          </div>
          <p className="m-0" style={{ fontSize: 15, lineHeight: "24px", color: "#C9C9C9" }}>
            {credit} de crédit salon. 10 points = 1 000 F.
          </p>
        </div>

        <div style={{ ...card, background: "var(--stage)", color: "var(--ink)" }}>
          <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
            Abonnement
          </h2>
          {membership ? (
            <>
              <div className="mn-display" style={{ flex: 1, fontSize: 44, lineHeight: 1 }}>
                {membership.planName}
              </div>
              <p className="m-0" style={{ fontSize: 15, color: "var(--soft)" }}>
                {plan ? `${membershipMoney(plan.f)} par mois` : "par mois"}
              </p>
            </>
          ) : (
            <>
              <p className="m-0" style={{ flex: 1, fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
                Vous n’avez pas encore d’abonnement.
              </p>
              <div>
                <Link
                  href="/abonnements"
                  className="mn-b"
                  style={{
                    ...cta,
                    background: "var(--pri)",
                    color: "var(--prifg)",
                    border: 0,
                  }}
                >
                  Choisir ma carte
                </Link>
              </div>
            </>
          )}
        </div>

        <div style={{ ...card, background: "var(--tile)" }}>
          <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
            Rendez-vous
          </h2>
          {nextRdv ? (
            <div className="flex" style={{ flex: 1, flexDirection: "column", gap: 6 }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{nextRdv.serviceName}</div>
              <div style={{ fontSize: 14, lineHeight: "22px", color: "var(--soft)" }}>
                {nextRdv.dateLabel} · {nextRdv.time}
              </div>
            </div>
          ) : (
            <p className="m-0" style={{ flex: 1, fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
              Aucun rendez-vous à venir.
            </p>
          )}
          <div className="flex flex-nowrap items-center" style={{ gap: 8 }}>
            <Link
              href="/rendez-vous"
              className="mn-b"
              style={{
                ...cta,
                minHeight: 44,
                padding: "0 18px",
                fontSize: 14,
                background: "var(--ink)",
                color: "var(--bg)",
                border: "1px solid var(--ink)",
                whiteSpace: "nowrap",
              }}
            >
              Prendre rendez-vous
            </Link>
            <button
              className="mn-b"
              type="button"
              onClick={() => setRdvOpen(true)}
              style={{
                ...cta,
                minHeight: 44,
                padding: "0 18px",
                fontSize: 14,
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--ink)",
                whiteSpace: "nowrap",
              }}
            >
              Voir plus
            </button>
          </div>
        </div>
      </div>

      {rdvOpen ? (
        <RendezVousDialog
          bookings={data.bookings || []}
          busy={busy}
          onCancel={onCancel}
          onClose={() => setRdvOpen(false)}
        />
      ) : null}

      <section
        style={{
          boxSizing: "border-box",
          padding: 28,
          borderRadius: 34,
          border: "1px solid var(--line)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
          Mes paiements
        </h2>
        {orders.length === 0 ? (
          <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)" }}>
            Vos reçus apparaîtront ici après un achat ou un abonnement.
          </p>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between"
              style={{ gap: "12px 24px", padding: "14px 0", borderTop: "1px solid var(--line)" }}
            >
              <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                <div style={{ fontSize: 16, lineHeight: "24px", fontWeight: 600 }}>
                  {order.items[0]?.name || order.number}
                </div>
                <div style={{ fontSize: 14, lineHeight: "22px", color: "var(--soft)" }}>
                  {dateFr(order.paidAt || order.createdAt)}
                  {order.paymentMethod ? `, ${methodLabel(order.paymentMethod)}` : ""}
                </div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, whiteSpace: "nowrap" }}>
                {formatFcfa(order.items?.length ? invoiceTotal(order.items) : order.amount)}
              </div>
              <button
                className="mn-b"
                type="button"
                onClick={() => onOpenBill(order)}
                style={{
                  ...cta,
                  minHeight: 46,
                  padding: "0 18px",
                  fontSize: 15,
                  background: "transparent",
                  color: "var(--ink)",
                  border: "1px solid var(--ink)",
                }}
              >
                Voir le reçu
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

function RendezVousDialog({
  bookings,
  busy,
  onCancel,
  onClose,
}: {
  bookings: Booking[];
  busy: string;
  onCancel: (booking: Booking) => void;
  onClose: () => void;
}) {
  const upcoming = soonest(bookings.filter((item) => item.status === "nouveau" || item.status === "confirme"));
  const past = [...bookings]
    .filter((item) => item.status === "termine" || item.status === "annule")
    .sort((a, b) => bookingStamp(b).localeCompare(bookingStamp(a)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  function row(item: Booking, canCancel: boolean) {
    return (
      <div
        key={item.id}
        className="flex flex-wrap items-center justify-between"
        style={{ gap: 12, padding: "14px 0", borderTop: "1px solid var(--line)" }}
      >
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{item.serviceName}</div>
          <div style={{ fontSize: 14, lineHeight: "22px", color: "var(--soft)" }}>
            {item.dateLabel} · {item.time}
            {item.place === "domicile" ? " · À domicile" : ""}
          </div>
        </div>
        <div style={{ fontSize: 14, color: "var(--soft)", whiteSpace: "nowrap" }}>{BOOKING_LABEL[item.status]}</div>
        {canCancel ? (
          <button
            className="mn-b"
            type="button"
            disabled={busy === `cancel-${item.id}`}
            onClick={() => onCancel(item)}
            style={{
              ...cta,
              minHeight: 44,
              padding: "0 18px",
              fontSize: 14,
              background: "transparent",
              color: "var(--ink)",
              border: "1px solid var(--ink)",
            }}
          >
            Annuler
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflowY: "auto",
        padding: 16,
        boxSizing: "border-box",
        background: "rgba(0,0,0,.62)",
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Rendez-vous"
        className="mn-pop mn-page"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 560,
          boxSizing: "border-box",
          padding: 34,
          borderRadius: 34,
          background: "var(--bg)",
          color: "var(--ink)",
          maxHeight: "92dvh",
          overflowY: "auto",
        }}
      >
        <div className="flex items-start justify-between" style={{ gap: 16 }}>
          <h2 className="mn-display m-0" style={{ fontSize: 32, lineHeight: 1.1 }}>
            Rendez-vous
          </h2>
          <button
            type="button"
            className="mn-b"
            aria-label="Fermer"
            onClick={onClose}
            style={{
              width: 44,
              height: 44,
              padding: 0,
              border: 0,
              borderRadius: 22,
              background: "transparent",
              color: "var(--ink)",
              cursor: "pointer",
            }}
          >
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 15, fontWeight: 600, padding: "12px 0 2px" }}>À venir</div>
          {upcoming.length === 0 ? (
            <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "var(--soft)", padding: "8px 0 14px" }}>
              Aucun rendez-vous à venir.
            </p>
          ) : (
            upcoming.map((item) => row(item, true))
          )}
        </div>

        {past.length > 0 ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 15, fontWeight: 600, padding: "12px 0 2px" }}>Passés</div>
            {past.map((item) => row(item, false))}
          </div>
        ) : null}

        <div style={{ paddingTop: 22 }}>
          <Link
            href="/rendez-vous"
            className="mn-b"
            style={{
              ...cta,
              background: "var(--pri)",
              color: "var(--prifg)",
              border: 0,
            }}
          >
            Prendre rendez-vous
          </Link>
        </div>
      </div>
    </div>
  );
}

function ReceiptDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const total = invoice.items?.length ? invoiceTotal(invoice.items) : invoice.amount;
  const pts = Math.floor((total || 0) / 1000);
  const pay = invoice.paymentMethod ? methodLabel(invoice.paymentMethod) : "en ligne";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function printReceipt() {
    window.print();
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflowY: "auto",
        padding: 16,
        boxSizing: "border-box",
        background: "rgba(0,0,0,.62)",
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Reçu"
        className="mn-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 480,
          boxSizing: "border-box",
          padding: 30,
          borderRadius: 34,
          background: "#FFFFFF",
          color: "#0B0B0B",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png?v=gold"
          alt="MAC NATION"
          style={{ display: "block", width: 112, height: 54, objectFit: "contain", filter: "brightness(0)", marginBottom: 18 }}
        />
        <div className="flex items-baseline justify-between" style={{ gap: 16, paddingBottom: 14 }}>
          <h2 className="m-0" style={{ fontSize: 22, lineHeight: "30px", fontWeight: 600 }}>
            Reçu
          </h2>
          <span style={{ fontSize: 14, color: "#565656" }}>{dateFr(invoice.paidAt || invoice.createdAt)}</span>
        </div>
        {(invoice.items || []).map((line) => (
          <div
            key={`${line.name}-${line.unitPrice}`}
            className="flex justify-between"
            style={{ gap: 16, padding: "12px 0", borderTop: "1px solid #DEDEDE", fontSize: 16, lineHeight: "24px" }}
          >
            <span>
              {line.name}
              {line.qty > 1 ? ` × ${line.qty}` : ""}
            </span>
            <span style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{formatFcfa(line.qty * line.unitPrice)}</span>
          </div>
        ))}
        {!invoice.items?.length ? (
          <div className="flex justify-between" style={{ gap: 16, padding: "12px 0", borderTop: "1px solid #DEDEDE", fontSize: 16 }}>
            <span>{invoice.number}</span>
            <span style={{ fontWeight: 500 }}>{formatFcfa(total)}</span>
          </div>
        ) : null}
        <div
          className="flex items-baseline justify-between"
          style={{ gap: 16, padding: "16px 0 10px", borderTop: "2px solid #D6AB2B" }}
        >
          <span style={{ fontSize: 17, fontWeight: 600 }}>Total</span>
          <span style={{ fontSize: 28, fontWeight: 600, whiteSpace: "nowrap" }}>{formatFcfa(total)}</span>
        </div>
        <div style={{ fontSize: 14, lineHeight: "22px", color: "#565656" }}>
          Payé avec {pay}. {pts} points ajoutés à votre compte.
        </div>
        <div className="flex flex-wrap" style={{ gap: 10, paddingTop: 22 }}>
          <button
            className="mn-gold-cta mn-b"
            type="button"
            onClick={printReceipt}
            style={{ ...cta, flex: "1 1 190px", minHeight: 48, padding: "0 22px", fontSize: 15, border: 0 }}
          >
            Télécharger le PDF
          </button>
          <button
            className="mn-b"
            type="button"
            onClick={onClose}
            style={{
              ...cta,
              flex: "1 1 110px",
              minHeight: 48,
              padding: "0 22px",
              fontSize: 15,
              background: "transparent",
              color: "#0B0B0B",
              border: "1px solid #0B0B0B",
            }}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
