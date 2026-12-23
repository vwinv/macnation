"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import AdminNav from "@/components/admin/AdminNav";

export default function AdminFrame({ children }: { children: React.ReactNode }) {
  const { dark } = useTheme();
  const pathname = usePathname();
  const login = pathname === "/admin/login";

  return (
    <div
      className="mn-page mn-admin"
      data-theme={dark ? "nuit" : "jour"}
      style={{
        minHeight: "100dvh",
        background: login ? "#0B0B0B" : "var(--stage)",
        color: login ? "#FFFFFF" : "var(--ink)",
      }}
    >
      {login ? (
        children
      ) : (
        <div className="flex min-h-dvh flex-col md:flex-row">
          <AdminNav />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      )}
    </div>
  );
}
