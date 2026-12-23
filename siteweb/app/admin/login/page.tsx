"use client";

import { FormEvent, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { people } from "@/lib/assets";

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

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError("Mot de passe incorrect.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Connexion impossible.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main
      className="mn-page flex min-h-dvh items-center justify-center"
      data-theme="jour"
      style={{
        padding: "clamp(16px, 4vw, 48px)",
        background: "#0B0B0B",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 920,
          boxSizing: "border-box",
          padding: "clamp(10px, 1.1vw, 16px)",
          borderRadius: "clamp(34px, 3.4vw, 48px)",
          background: "#FFFFFF",
          color: "#0B0B0B",
          boxShadow: "0 24px 60px rgba(0,0,0,.35)",
          display: "flex",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            flex: "1 1 280px",
            minWidth: 0,
            minHeight: 280,
            position: "relative",
            overflow: "hidden",
            borderRadius: 34,
            background: "#0B0B0B",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={people.cut}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "78% 50%",
            }}
          />
        </div>
        <form
          onSubmit={onSubmit}
          style={{
            flex: "1 1 320px",
            minWidth: 0,
            boxSizing: "border-box",
            padding: "clamp(28px, 3.6vw, 52px) clamp(18px, 3.4vw, 48px)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <Logo className="h-12 w-28" onLight />
          <p className="m-0 text-[11px] tracking-[0.18em]" style={{ color: "#8A8A8A" }}>
            NORD FOIRE
          </p>
          <h1
            className="mn-display m-0"
            style={{ fontSize: "clamp(30px, 3.2vw, 44px)", lineHeight: 1, color: "#0B0B0B" }}
          >
            Backoffice
          </h1>
          <p className="m-0" style={{ fontSize: 16, lineHeight: "26px", color: "#565656" }}>
            Agenda, boutique, caisse et contenu du site.
          </p>
          <label className="flex flex-col" style={{ gap: 8, fontSize: 15, fontWeight: 500 }}>
            Mot de passe
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
              required
              style={field}
            />
          </label>
          {error ? <p className="m-0 text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={sending}
            className="mn-gold-cta mn-b cursor-pointer disabled:opacity-70"
            style={{
              minHeight: 52,
              borderRadius: 22,
              border: 0,
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            {sending ? "Entrée…" : "Entrer"}
          </button>
        </form>
      </div>
    </main>
  );
}
