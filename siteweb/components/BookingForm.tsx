"use client";

import { FormEvent, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CatalogImage from "@/components/CatalogImage";
import SoftPay from "@/components/SoftPay";
import { BOOKING_RESET_EVENT, BOOKING_SERVICE_EVENT, takeBookingService } from "@/lib/booking-intent";
import { people } from "@/lib/assets";
import { services as fallbackCatalog } from "@/lib/data";
import { bookingAmount, formatFcfa, isQuotedService, parseFcfa } from "@/lib/money";

const MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
] as const;

type MembershipInfo = {
  planName: string;
  visitsLeft: number;
  visitsTotal: number;
};

type Confirmation = {
  name: string;
  phone: string;
  email: string;
  service: string;
  dateLabel: string;
  time: string;
  when: string;
  place: "salon" | "domicile";
  address: string;
  invoiceId?: string;
  pendingId?: string;
  amount?: number;
  usedMembership?: boolean;
  visitsLeft?: number;
  visitsTotal?: number;
  accountCreated?: boolean;
  loginRequired?: boolean;
};

type BookingService = {
  id: string;
  name: string;
  duration: string;
  price: number | null;
  priceLabel: string | null;
  image?: string;
};

type DaySlot = {
  time: string;
  end?: string;
  label?: string;
  available?: boolean;
};

type ScheduleHour = {
  weekday: number;
  closed: boolean;
  openTime: string;
  closeTime: string;
};

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateLabel(date: Date) {
  return `${new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(date)} ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function whenLabel(date: Date, time: string) {
  const day = date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return time ? `${day} à ${time}` : day;
}

function servicePriceLabel(item: BookingService) {
  if (item.priceLabel) return item.priceLabel;
  if (item.price == null) return "Sur devis";
  return formatFcfa(item.price);
}

function quotedPriceLabel(item: BookingService, place: "salon" | "domicile") {
  if (isQuotedService(item.price, item.priceLabel)) return item.priceLabel || "Sur devis";
  if (place !== "domicile" || item.id === "domicile") return servicePriceLabel(item);
  return formatFcfa(bookingAmount(item.price ?? 0, place, item.id));
}

function hourLabel(slot: DaySlot) {
  if (slot.label) return slot.label;
  const [h, m] = slot.time.split(":");
  if (!h) return slot.time;
  if (!m || m === "00") return `${Number(h)}h`;
  return `${Number(h)}h${m}`;
}

function salonHours(day: Date, isToday: boolean) {
  const sun = day.getDay() === 0;
  const first = Math.max(sun ? 12 : 10, isToday ? new Date().getHours() + 1 : 0);
  const last = sun ? 20 : 21;
  const hours: string[] = [];
  for (let h = first; h < last; h += 1) hours.push(`${h}h`);
  return hours;
}

function timeFromLabel(label: string, slots: DaySlot[]) {
  const hour = Number.parseInt(label, 10);
  if (!Number.isFinite(hour)) return "";
  const hh = String(hour).padStart(2, "0");
  const exact = slots.find((slot) => slot.time === `${hh}:00`);
  if (exact) return exact.time;
  const sameHour = slots.find((slot) => slot.time.startsWith(`${hh}:`) && slot.available !== false);
  if (sameHour) return sameHour.time;
  return `${hh}:00`;
}

function chip(on: boolean): CSSProperties {
  return {
    background: on ? "#0B0B0B" : "transparent",
    color: on ? "#FFFFFF" : "#0B0B0B",
    border: `1px solid ${on ? "#D6AB2B" : "#D9D9D9"}`,
    fontFamily: "inherit",
  };
}

function fallbackServices(): BookingService[] {
  return fallbackCatalog.map((s) => {
    const quoted = /sur devis/i.test(s.price);
    return {
      id: s.id,
      name: s.name,
      duration: s.duration,
      price: quoted ? null : parseFcfa(s.price),
      priceLabel: quoted ? "Sur devis" : /à partir|dès/i.test(s.price) ? s.price.replace(/à partir de/i, "Dès") : null,
      image: s.id === "domicile" ? people.domicile : s.image,
    };
  });
}

function withImage(item: BookingService): BookingService {
  if (item.image) return item;
  const fb = fallbackCatalog.find((s) => s.id === item.id);
  return { ...item, image: fb?.image || people.cut };
}

export default function BookingForm({ initialServiceId }: { initialServiceId?: string }) {
  const [today, setToday] = useState<Date | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Date | null>(null);
  const [time, setTime] = useState("");
  const [timeLabel, setTimeLabel] = useState("");
  const [place, setPlace] = useState<"salon" | "domicile">("salon");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Confirmation | null>(null);
  const [paidOk, setPaidOk] = useState(false);
  const [payNow, setPayNow] = useState(true);
  const [useMembership, setUseMembership] = useState(false);
  const [membership, setMembership] = useState<MembershipInfo | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [slots, setSlots] = useState<DaySlot[]>([]);
  const [dayClosed, setDayClosed] = useState("");
  const [services, setServices] = useState<BookingService[]>(fallbackServices);
  const [serviceId, setServiceId] = useState(initialServiceId || "");
  const [hours, setHours] = useState<ScheduleHour[]>([]);
  const [closedDates, setClosedDates] = useState<string[]>([]);
  const router = useRouter();

  const service = services.find((s) => s.id === serviceId) || null;
  const onQuote = service ? isQuotedService(service.price, service.priceLabel) : false;

  useEffect(() => {
    if (onQuote) setPayNow(false);
  }, [onQuote]);

  useEffect(() => {
    function applyService(id: string) {
      setServiceId(id);
      setPlace(id === "domicile" ? "domicile" : "salon");
    }

    const stored = takeBookingService();
    const fromUrl = new URLSearchParams(window.location.search).get("service") || "";
    const picked = stored || fromUrl || initialServiceId || "";
    if (picked) applyService(picked);
    if (fromUrl) router.replace("/rendez-vous", { scroll: false });

    function onReset() {
      applyService("");
    }
    function onPicked(event: Event) {
      const id = (event as CustomEvent<string>).detail || takeBookingService();
      applyService(id);
    }
    window.addEventListener(BOOKING_RESET_EVENT, onReset);
    window.addEventListener(BOOKING_SERVICE_EVENT, onPicked);
    return () => {
      window.removeEventListener(BOOKING_RESET_EVENT, onReset);
      window.removeEventListener(BOOKING_SERVICE_EVENT, onPicked);
    };
  }, [router, initialServiceId]);

  useEffect(() => {
    fetch("/api/catalog/services", { cache: "no-store", signal: AbortSignal.timeout(4000) })
      .then((res) => res.json())
      .then((json: BookingService[] | { error?: string }) => {
        if (Array.isArray(json) && json.length) setServices(json.map(withImage));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    fetch("/api/bookings/schedule", { cache: "no-store", signal: AbortSignal.timeout(4000) })
      .then((res) => res.json())
      .then((json: { hours?: ScheduleHour[]; closedDates?: string[] }) => {
        if (Array.isArray(json.hours)) setHours(json.hours);
        if (Array.isArray(json.closedDates)) setClosedDates(json.closedDates);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const d = startOfDay(new Date());
    setToday(d);
  }, []);

  useEffect(() => {
    fetch("/api/compte/session", { cache: "no-store", signal: AbortSignal.timeout(4000) })
      .then((res) => res.json())
      .then((json: { name?: string; phone?: string; email?: string; membership?: MembershipInfo | null }) => {
        if (json.name || json.phone) {
          setName((current) => current || json.name || "");
          setPhone((current) => current || json.phone || "");
          setEmail((current) => current || json.email || "");
        }
        if (json.membership) {
          setMembership(json.membership);
          if (json.membership.visitsLeft > 0) {
            setUseMembership(true);
            setPayNow(false);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!selected || !serviceId) {
      setSlots([]);
      setDayClosed("");
      return;
    }
    const iso = toIso(selected);
    let cancelled = false;
    fetch(`/api/bookings/slots?date=${iso}&service=${encodeURIComponent(serviceId)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
      .then((res) => res.json())
      .then((json: { closed?: boolean; reason?: string; slots?: DaySlot[]; error?: string } | DaySlot[]) => {
        if (cancelled) return;
        if (Array.isArray(json)) {
          setDayClosed("");
          setSlots(json.filter((slot) => slot.available !== false));
          return;
        }
        if (json.closed) {
          setDayClosed(json.reason || "Fermé");
          setSlots([]);
          return;
        }
        setDayClosed("");
        setSlots((json.slots || []).filter((slot) => slot.available !== false));
      })
      .catch(() => {
        if (!cancelled) {
          setDayClosed("");
          setSlots([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selected, serviceId]);

  function isClosedDay(day: Date) {
    const iso = toIso(day);
    if (closedDates.includes(iso)) return true;
    const hour = hours.find((item) => item.weekday === day.getDay());
    return hour?.closed === true;
  }

  const week = useMemo(() => {
    if (!today) return [];
    const now = new Date();
    const from = now.getHours() >= (now.getDay() === 0 ? 19 : 20) ? 1 : 0;
    const out: { date: Date; d: string; n: number; m: string }[] = [];
    for (let i = from; i < from + 7; i += 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const weekday = date.toLocaleDateString("fr-FR", { weekday: "short" });
      out.push({
        date,
        d: i === 0 ? "Auj." : weekday,
        n: date.getDate(),
        m: date.toLocaleDateString("fr-FR", { month: "short" }),
      });
    }
    return out;
  }, [today]);

  useEffect(() => {
    if (serviceId || !services.length) return;
    setServiceId(services[0].id);
    setPlace(services[0].id === "domicile" ? "domicile" : "salon");
  }, [services, serviceId]);

  useEffect(() => {
    if (selected || !week.length) return;
    const first = week.find((d) => !isClosedDay(d.date));
    if (first) setSelected(first.date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week]);

  function showMessage(message: string) {
    setError(message);
    requestAnimationFrame(() => {
      box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !service || !selected || !time) {
      showMessage("Choisissez un jour, une heure et une prestation, puis indiquez votre nom et votre téléphone.");
      return;
    }
    if (place === "domicile" && !address.trim()) {
      showMessage("Pour une coiffure à domicile, indiquez le quartier et l'adresse.");
      return;
    }

    const confirmation: Confirmation = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      service: `${service.name} · ${useMembership && membership && membership.visitsLeft > 0 ? `Inclus · ${membership.planName}` : quotedPriceLabel(service, place)}`,
      dateLabel: dateLabel(selected),
      time: timeLabel || time,
      when: whenLabel(selected, timeLabel || time),
      place,
      address: address.trim(),
    };

    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: confirmation.name,
          phone: confirmation.phone,
          email: confirmation.email,
          serviceId: service.id,
          dateLabel: confirmation.dateLabel,
          dateIso: toIso(selected),
          time,
          place,
          address: confirmation.address,
          payNow: onQuote || useMembership ? false : payNow,
          useMembership: Boolean(membership && membership.visitsLeft > 0 && useMembership && !onQuote),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
        invoiceId?: string;
        pendingId?: string;
        amount?: number;
        usedMembership?: boolean;
        membership?: { visitsLeft?: number; visitsTotal?: number };
        accountCreated?: boolean;
        loginRequired?: boolean;
      } | null;
      if (!res.ok) {
        showMessage(json?.error || "Impossible d'envoyer la demande. Réessayez.");
        return;
      }
      setDone({
        ...confirmation,
        invoiceId: json?.invoiceId,
        pendingId: json?.pendingId,
        amount: json?.amount,
        usedMembership: json?.usedMembership,
        visitsLeft: json?.membership?.visitsLeft,
        visitsTotal: json?.membership?.visitsTotal,
        accountCreated: json?.accountCreated,
        loginRequired: json?.loginRequired,
      });
      if (json?.usedMembership && membership) {
        const visitsLeft = Math.max(0, membership.visitsLeft - 1);
        setMembership({ ...membership, visitsLeft });
        if (visitsLeft === 0) setUseMembership(false);
      }
      requestAnimationFrame(() => {
        box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    } catch {
      showMessage("Connexion interrompue. Vérifiez internet et réessayez.");
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setDone(null);
    setPaidOk(false);
    setSelected(null);
    setTime("");
    setTimeLabel("");
    setError("");
    setAddress("");
    if (membership && membership.visitsLeft > 0) {
      setUseMembership(true);
      setPayNow(false);
    } else {
      setUseMembership(false);
      setPayNow(true);
    }
  }

  const hourChoices = useMemo(() => {
    if (!selected) return [];
    return salonHours(selected, today ? sameDay(selected, today) : false);
  }, [selected, today]);

  useEffect(() => {
    if (!hourChoices.length) {
      setTime("");
      setTimeLabel("");
      return;
    }
    setTimeLabel((current) =>
      current && hourChoices.includes(current) ? current : hourChoices[Math.min(4, hourChoices.length - 1)],
    );
  }, [hourChoices]);

  useEffect(() => {
    if (!timeLabel) return;
    setTime(timeFromLabel(timeLabel, slots));
  }, [timeLabel, slots]);

  const recapWhen = selected ? whenLabel(selected, timeLabel || (time ? hourLabel({ time }) : "")) : "—";
  const recapWhere = place === "domicile" ? "À domicile, Dakar" : "Salon Nord Foire";
  const recapPrice = service
    ? useMembership && membership && membership.visitsLeft > 0
      ? `Inclus · ${membership.planName}`
      : quotedPriceLabel(service, place)
    : "—";
  const recapImage = service?.image || people.cut;
  const needContact = !name.trim() || !phone.trim() || (place === "domicile" && !address.trim());

  const fieldStyle: CSSProperties = {
    minHeight: 52,
    borderRadius: 22,
    border: "1px solid #D9D9D9",
    background: "transparent",
    padding: "0 18px",
    fontSize: 16,
    color: "#0B0B0B",
    outline: "none",
    fontFamily: "inherit",
  };

  if (done) {
    const reserved = paidOk || done.usedMembership || (!done.pendingId && !done.loginRequired);
    return (
      <div ref={box} className="scroll-mt-28">
        <div
          className="box-border"
          style={{ borderRadius: 34, padding: "clamp(28px, 5vw, 72px)", background: "#0B0B0B", color: "#FFFFFF" }}
        >
          <div className="flex flex-wrap items-center" style={{ gap: 24 }}>
            <span className="inline-flex rounded-full bg-white p-4 text-[#0B0B0B]">
              <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12.5l5.5 5.5L20 6.5" />
              </svg>
            </span>
            <div className="min-w-0 flex-[1_1_320px]">
              <h2
                className="mn-display m-0 text-balance leading-none text-white"
                style={{ fontSize: "clamp(30px, 2.65vw, 38px)" }}
              >
                {reserved ? "C’est réservé." : done.pendingId ? "Payer pour confirmer." : "Demande enregistrée."}
              </h2>
              <p className="mb-0 mt-[10px] text-[17px] leading-[27px] text-white">
                {done.service.split(" · ")[0]}, {done.when}. {done.place === "domicile" ? "À domicile, Dakar" : "Salon Nord Foire"}.
              </p>
            </div>
            <div className="flex flex-wrap" style={{ gap: 12 }}>
              <Link
                href="/compte/rendez-vous"
                className="inline-flex min-h-[52px] items-center justify-center rounded-[22px] bg-white px-[26px] text-[16px] font-medium text-[#0B0B0B] transition-[filter] hover:brightness-110"
              >
                Voir mes rendez-vous
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-[22px] border border-white bg-transparent px-[26px] text-[16px] font-medium text-white transition-[filter] hover:brightness-110"
              >
                Nouveau rendez-vous
              </button>
            </div>
          </div>
          {done.pendingId && (done.amount || 0) > 0 ? (
            <div className="mt-8">
              <SoftPay
                pendingId={done.pendingId}
                amount={done.amount || 0}
                name={done.name}
                phone={done.phone}
                email={done.email}
                accountCreated={done.accountCreated}
                kind="booking"
                hideMethods
                onPaid={() => setPaidOk(true)}
              />
            </div>
          ) : done.invoiceId && (done.amount || 0) > 0 ? (
            <div className="mt-8">
              <SoftPay
                invoiceId={done.invoiceId}
                amount={done.amount || 0}
                name={done.name}
                phone={done.phone}
                email={done.email}
                accountCreated={done.accountCreated}
                kind="booking"
                hideMethods
                onPaid={() => setPaidOk(true)}
              />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div ref={box} className="scroll-mt-28">
    <form noValidate onSubmit={onSubmit}>
      <div className="flex flex-wrap items-start" style={{ gap: "clamp(32px, 4vw, 64px)" }}>
        <div className="flex min-w-0 flex-[999_1_560px] flex-col" style={{ gap: 48 }}>
          <div className="flex flex-col" style={{ gap: 18 }}>
            <h2 className="m-0 text-[24px] font-semibold leading-8">La prestation</h2>
            <div
              className="grid"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(225px, 100%), 1fr))", gap: 10 }}
            >
              {services.map((item) => {
                const on = item.id === serviceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setServiceId(item.id);
                      setPlace(item.id === "domicile" ? "domicile" : "salon");
                      setError("");
                    }}
                    className="flex min-h-[52px] cursor-pointer items-center text-left text-[16px]"
                    style={{ ...chip(on), borderRadius: 22, padding: "8px 14px 8px 8px", gap: 12 }}
                  >
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[14px] bg-[#1A1A1A]">
                      <CatalogImage src={item.image || people.cut} alt="" sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1 font-medium">
                      {item.name}
                      <span className="block text-[13px] font-normal">
                        {quotedPriceLabel(item, item.id === "domicile" ? "domicile" : "salon")}, {item.duration}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col" style={{ gap: 18 }}>
            <h2 className="m-0 text-[24px] font-semibold leading-8">Le jour</h2>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 10 }}>
              {week.map((day) => {
                const on = selected ? sameDay(day.date, selected) : false;
                const closed = isClosedDay(day.date);
                return (
                  <button
                    key={toIso(day.date)}
                    type="button"
                    disabled={closed}
                    aria-pressed={on}
                    title={closed ? "Fermé" : undefined}
                    onClick={() => {
                      setSelected(day.date);
                      setError("");
                    }}
                    className="flex min-h-[52px] cursor-pointer flex-col items-center text-[14px] disabled:cursor-not-allowed disabled:opacity-40"
                    style={{ ...chip(on), borderRadius: 22, padding: "12px 4px", gap: 2 }}
                  >
                    <span>{day.d}</span>
                    <span className="mn-display leading-[1.1]" style={{ fontSize: 26 }}>
                      {day.n}
                    </span>
                    <span>{day.m}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col" style={{ gap: 18 }}>
            <h2 className="m-0 text-[24px] font-semibold leading-8">L’heure</h2>
            {dayClosed ? (
              <p className="m-0 text-[16px] leading-[26px] text-[#565656]">Fermé ce jour-là.</p>
            ) : (
              <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: 10 }}>
                {hourChoices.map((label) => {
                  const on = timeLabel === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setTimeLabel(label);
                        setTime(timeFromLabel(label, slots));
                        setError("");
                      }}
                      className="min-h-[52px] cursor-pointer text-[16px] font-medium"
                      style={{ ...chip(on), borderRadius: 22, padding: "0 8px", fontFamily: "inherit" }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {needContact ? (
            <div className="flex flex-col" style={{ gap: 18 }}>
              <h2 className="m-0 text-[24px] font-semibold leading-8">Vos coordonnées</h2>
              <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(225px, 100%), 1fr))", gap: 10 }}>
                <input style={fieldStyle} name="name" autoComplete="name" placeholder="Nom complet" value={name} onChange={(e) => setName(e.target.value)} />
                <input style={fieldStyle} name="phone" type="tel" autoComplete="tel" placeholder="Téléphone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <input style={fieldStyle} name="email" inputMode="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                {place === "domicile" ? (
                  <input
                    style={fieldStyle}
                    name="address"
                    placeholder="Adresse / quartier"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <aside
          className="box-border min-w-0 max-w-[440px] flex-[1_1_340px] overflow-hidden"
          style={{ borderRadius: 34, background: "#0B0B0B", color: "#FFFFFF" }}
        >
          <div className="relative block h-[240px] w-full bg-[#1A1A1A]">
            <CatalogImage src={recapImage} alt={service?.name || ""} sizes="440px" className="object-cover" />
          </div>
          <div className="flex flex-col" style={{ padding: 28, gap: 20 }}>
            <h2 className="mn-display m-0 leading-[1.1]" style={{ fontSize: 32 }}>
              {service?.name || "Prestation"}
            </h2>
            <div>
              {(
                [
                  ["Quand", recapWhen],
                  ["Durée", service?.duration || "—"],
                  ["Où", recapWhere],
                  ["Tarif", recapPrice],
                ] as const
              ).map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between text-[16px]"
                  style={{ gap: 20, padding: "14px 0", borderBottom: "1px solid #2F2F2F" }}
                >
                  <span style={{ color: "#B5B5B5" }}>{k}</span>
                  <span className="text-right font-medium">{v}</span>
                </div>
              ))}
            </div>

            {error ? (
              <p role="alert" className="m-0 text-sm" style={{ color: "#E8B4B4" }}>
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={sending}
              className="mn-gold-cta inline-flex w-full min-h-[52px] cursor-pointer items-center justify-center text-[16px] font-medium leading-[1.2] disabled:cursor-wait disabled:opacity-70"
              style={{
                border: 0,
                borderRadius: 22,
                padding: "0 26px",
                boxShadow: "inset 0 1px 0 rgba(255,246,214,.75)",
                fontFamily: "inherit",
              }}
            >
              {sending ? "Envoi…" : "Confirmer le rendez-vous"}
            </button>
          </div>
        </aside>
      </div>
    </form>
    </div>
  );
}
