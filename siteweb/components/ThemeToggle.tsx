"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "@/components/ThemeProvider";

export default function ThemeToggle({
  variant = "icon",
  tone = "onDark",
  className = "",
}: {
  variant?: "icon" | "pills" | "menu";
  tone?: "onDark" | "onSurface" | "ghost";
  className?: string;
}) {
  const { dark, setTheme, toggleTheme } = useTheme();

  if (variant === "pills") {
    return (
      <div className={`flex flex-col gap-3 ${className}`}>
        <div>
          <p className="text-sm font-semibold text-black">Apparence</p>
          <p className="mt-0.5 text-xs text-gray-500">{dark ? "Mode sombre" : "Mode clair"}</p>
        </div>
        <div className="flex rounded-xl bg-gray-100 p-1 ring-1 ring-black/10">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              dark ? "bg-black text-white" : "text-gray-500 hover:text-black"
            }`}
          >
            Sombre
          </button>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              !dark ? "bg-black text-white" : "text-gray-500 hover:text-black"
            }`}
          >
            Clair
          </button>
        </div>
      </div>
    );
  }

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`flex w-full items-center justify-between rounded-full px-4 py-3 text-sm text-white transition-colors hover:bg-white/10 ${className}`}
      >
        <span>{dark ? "Mode clair" : "Mode sombre"}</span>
        {dark ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      onClick={toggleTheme}
      className={`relative flex shrink-0 cursor-pointer items-center justify-center transition-all ${
        tone === "ghost"
          ? "h-11 w-11 bg-transparent p-0 text-white hover:opacity-70"
          : tone === "onSurface"
            ? "h-9 w-9 rounded-full text-black ring-1 ring-black/15 hover:text-[#e0b12c]"
            : "h-9 w-9 rounded-full text-white ring-1 ring-white/20 hover:text-[#e0b12c]"
      } ${className}`}
      style={tone === "ghost" ? { border: 0, borderRadius: 22 } : undefined}
    >
      {tone === "ghost" ? (
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" style={{ flex: "none" }}>
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
        </svg>
      ) : dark ? (
        <Sun size={20} weight="bold" />
      ) : (
        <Moon size={20} weight="bold" />
      )}
    </button>
  );
}
