"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Crown, House, Images, MapPin, ShoppingBag, Sparkle, Clock } from "@phosphor-icons/react";
import SiteImageField from "@/components/admin/SiteImageField";
import {
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_IMAGES,
  SITE_IMAGE_CROPS,
  mergeSiteContent,
  type SiteContent,
  type SiteImages,
} from "@/lib/site-content";

const TABS = [
  { id: "hero", label: "Hero", hint: "Plein écran d’accueil : titre, boutons, photos du carrousel.", Icon: House },
  { id: "vision", label: "Vision", hint: "Titre et trois cartes « Marbre et or / savoir-faire / savoir-être ».", Icon: Sparkle },
  { id: "salon", label: "Salon", hint: "« Entrez dans le salon » et les photos du bandeau.", Icon: Images },
  { id: "shop", label: "Boutique", hint: "Bloc « À emporter » de l’accueil. Les produits se gèrent dans Catalogue.", Icon: ShoppingBag },
  { id: "plans", label: "Abonnements", hint: "« Votre carte de la nation ». Les formules se gèrent dans Catalogue.", Icon: Crown },
  { id: "histoire", label: "Histoire", hint: "Photo et dates de « Notre histoire ».", Icon: Clock },
  { id: "visite", label: "Visite", hint: "Adresse, horaires et téléphone de « Passez nous voir ».", Icon: MapPin },
] as const;

type TabId = (typeof TABS)[number]["id"];

const field = "w-full";
const area = "w-full";

const CAROUSEL: { key: keyof SiteImages; label: string }[] = [
  { key: "hero", label: "Photo 1" },
  { key: "salonBanner", label: "Photo 2" },
  { key: "brandOffer", label: "Photo 3" },
  { key: "boutique", label: "Photo 4" },
];

export default function AdminContenuPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("hero");
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const contentRef = useRef(content);
  contentRef.current = content;
  const current = TABS.find((item) => item.id === tab) ?? TABS[0];

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/site-content", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const json = (await res.json()) as { content?: unknown; error?: string };
      if (!res.ok) {
        setError(json.error || "Chargement impossible.");
        return;
      }
      setContent(mergeSiteContent(json.content));
    } catch {
      setError("Chargement impossible.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  function patch<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent((currentContent) => ({ ...currentContent, [key]: value }));
    setSaved("");
  }

  async function persistImages(images: SiteImages) {
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      });
      const json = (await res.json().catch(() => null)) as { content?: unknown; error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Photo non enregistrée.");
        return;
      }
      setSaved("Photo enregistrée.");
    } catch {
      setError("Photo non enregistrée.");
    }
  }

  function patchImages(next: Partial<SiteImages>) {
    const images = { ...contentRef.current.images, ...next };
    const updated = { ...contentRef.current, images };
    contentRef.current = updated;
    setContent(updated);
    setSaved("");
    void persistImages(images);
  }

  function patchBrandValue(index: number, key: "title" | "body", value: string) {
    setContent((currentContent) => ({
      ...currentContent,
      brandValues: currentContent.brandValues.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
    setSaved("");
  }

  function patchHistory(index: number, key: "year" | "title" | "body", value: string) {
    setContent((currentContent) => ({
      ...currentContent,
      brandHistory: currentContent.brandHistory.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
    setSaved("");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: contentRef.current }),
      });
      const json = (await res.json().catch(() => null)) as { content?: unknown; error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Enregistrement impossible.");
        return;
      }
      setContent(mergeSiteContent(json?.content));
      setSaved("Contenu enregistré.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col px-5 py-10 sm:px-8">
      <h1
        className="mn-display m-0 text-balance"
        style={{ fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 1 }}
      >
        Contenu du site
      </h1>
      <p className="mt-3 m-0 max-w-2xl text-[16px] leading-[26px]" style={{ color: "var(--soft)" }}>
        Textes et photos de l’accueil, dans l’ordre du site. Les photos sont publiées tout de suite.
      </p>

      <div role="tablist" aria-label="Parties du site" className="mt-8 flex flex-wrap gap-2">
        {TABS.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              id={`contenu-tab-${item.id}`}
              aria-controls={`contenu-panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                active ? "bg-black text-white" : "bg-gray-900 text-gray-400 ring-1 ring-black/10 hover:text-black"
              }`}
            >
              <item.Icon size={18} weight={active ? "fill" : "regular"} />
              {item.label}
            </button>
          );
        })}
      </div>

      {error ? <p className="mt-6 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {saved ? <p className="mt-6 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">{saved}</p> : null}

      <form onSubmit={(e) => void save(e)} className="mt-6 flex flex-1 flex-col">
        <section
          role="tabpanel"
          id={`contenu-panel-${current.id}`}
          aria-labelledby={`contenu-tab-${current.id}`}
          className="rounded-2xl bg-white p-5 ring-1 ring-black/10 sm:p-8"
        >
          <h2 className="m-0 text-[22px] font-semibold leading-[30px]">{current.label}</h2>
          <p className="mt-1 m-0 text-sm" style={{ color: "var(--soft)" }}>
            {current.hint}
          </p>

          {tab === "hero" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input value={content.heroTitle} onChange={(e) => patch("heroTitle", e.target.value)} className={field} />
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-[15px] font-medium">
                  Bouton principal
                  <input value={content.heroCta} onChange={(e) => patch("heroCta", e.target.value)} className={field} />
                </label>
                <label className="flex flex-col gap-2 text-[15px] font-medium">
                  Bouton secondaire
                  <input
                    value={content.heroSecondaryCta}
                    onChange={(e) => patch("heroSecondaryCta", e.target.value)}
                    className={field}
                  />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {CAROUSEL.map((item) => (
                  <SiteImageField
                    key={item.key}
                    label={item.label}
                    src={String(content.images[item.key] || "")}
                    fallback={String(DEFAULT_SITE_IMAGES[item.key] || "")}
                    spec={SITE_IMAGE_CROPS.hero}
                    onChange={(url) => patchImages({ [item.key]: url } as Partial<SiteImages>)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {tab === "vision" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input value={content.brandTitle} onChange={(e) => patch("brandTitle", e.target.value)} className={field} />
              </label>
              {content.brandValues.map((item, index) => (
                <div key={`value-${index}`} className="grid gap-3 rounded-2xl p-4 ring-1 ring-black/10">
                  <p className="text-xs font-medium" style={{ color: "var(--soft)" }}>
                    Carte {index + 1}
                  </p>
                  <input
                    value={item.title}
                    onChange={(e) => patchBrandValue(index, "title", e.target.value)}
                    className={field}
                  />
                  <textarea
                    value={item.body}
                    onChange={(e) => patchBrandValue(index, "body", e.target.value)}
                    rows={4}
                    className={area}
                  />
                </div>
              ))}
            </div>
          ) : null}

          {tab === "salon" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input
                  value={content.salonGalleryTitle}
                  onChange={(e) => patch("salonGalleryTitle", e.target.value)}
                  className={field}
                />
              </label>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {content.images.salonGallery.map((src, index) => (
                  <SiteImageField
                    key={`salon-${index}`}
                    label={`Photo ${index + 1}`}
                    src={src}
                    fallback={DEFAULT_SITE_IMAGES.salonGallery[index] || DEFAULT_SITE_IMAGES.salonGallery[0]}
                    spec={SITE_IMAGE_CROPS.salonGallery}
                    layout="mosaic"
                    onChange={(url) =>
                      patchImages({
                        salonGallery: contentRef.current.images.salonGallery.map((item, i) => (i === index ? url : item)),
                      })
                    }
                  />
                ))}
              </div>
            </div>
          ) : null}

          {tab === "shop" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input value={content.boutiqueTitle} onChange={(e) => patch("boutiqueTitle", e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Bouton
                <input value={content.boutiqueCta} onChange={(e) => patch("boutiqueCta", e.target.value)} className={field} />
              </label>
            </div>
          ) : null}

          {tab === "plans" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input value={content.plansTitle} onChange={(e) => patch("plansTitle", e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Texte
                <textarea
                  value={content.plansText}
                  onChange={(e) => patch("plansText", e.target.value)}
                  rows={3}
                  className={area}
                />
              </label>
            </div>
          ) : null}

          {tab === "histoire" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Titre
                <input
                  value={content.brandHistoryTitle}
                  onChange={(e) => patch("brandHistoryTitle", e.target.value)}
                  className={field}
                />
              </label>
              <SiteImageField
                label="Photo"
                src={content.images.brandPlace}
                fallback={DEFAULT_SITE_IMAGES.brandPlace}
                spec={SITE_IMAGE_CROPS.brandMosaic}
                onChange={(url) => patchImages({ brandPlace: url })}
              />
              {content.brandHistory.map((item, index) => (
                <div key={`history-${index}`} className="grid gap-3 rounded-2xl p-4 ring-1 ring-black/10 sm:grid-cols-[140px_1fr]">
                  <label className="flex flex-col gap-2 text-[15px] font-medium">
                    Année
                    <input
                      value={item.year}
                      onChange={(e) => patchHistory(index, "year", e.target.value)}
                      className={field}
                    />
                  </label>
                  <div className="grid gap-3">
                    <label className="flex flex-col gap-2 text-[15px] font-medium">
                      Titre
                      <input
                        value={item.title}
                        onChange={(e) => patchHistory(index, "title", e.target.value)}
                        className={field}
                      />
                    </label>
                    <label className="flex flex-col gap-2 text-[15px] font-medium">
                      Texte
                      <textarea
                        value={item.body}
                        onChange={(e) => patchHistory(index, "body", e.target.value)}
                        rows={3}
                        className={area}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {tab === "visite" ? (
            <div className="mt-6 grid gap-5">
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Adresse
                <input value={content.salonAddress} onChange={(e) => patch("salonAddress", e.target.value)} className={field} />
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-[15px] font-medium">
                  Ville
                  <input value={content.salonCity} onChange={(e) => patch("salonCity", e.target.value)} className={field} />
                </label>
                <label className="flex flex-col gap-2 text-[15px] font-medium">
                  Pays
                  <input value={content.salonCountry} onChange={(e) => patch("salonCountry", e.target.value)} className={field} />
                </label>
              </div>
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Horaires
                <input value={content.salonHours} onChange={(e) => patch("salonHours", e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Téléphone
                <input value={content.salonPhone} onChange={(e) => patch("salonPhone", e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-2 text-[15px] font-medium">
                Bouton
                <input value={content.salonCta} onChange={(e) => patch("salonCta", e.target.value)} className={field} />
              </label>
            </div>
          ) : null}
        </section>

        <div className="sticky bottom-0 mt-auto flex items-center justify-between gap-3 py-5" style={{ background: "var(--stage)" }}>
          <p className="text-xs" style={{ color: "var(--soft)" }}>
            {saved || "Les photos sont publiées tout de suite. Enregistre pour les textes."}
          </p>
          <button type="submit" disabled={busy} className="btn-gold h-11 cursor-pointer rounded-lg px-6 text-sm font-medium disabled:opacity-50">
            {busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </main>
  );
}
