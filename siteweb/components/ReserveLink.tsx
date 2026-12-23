"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearBookingService, setBookingService } from "@/lib/booking-intent";

export default function ReserveLink({
  serviceId,
  className,
  style,
  onClick,
  children,
}: {
  serviceId?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Link
      href="/rendez-vous"
      className={className}
      style={style}
      onClick={(e) => {
        if (serviceId) setBookingService(serviceId);
        else clearBookingService();
        onClick?.();
        if (window.location.pathname === "/rendez-vous") {
          e.preventDefault();
          router.replace("/rendez-vous");
        }
      }}
    >
      {children}
    </Link>
  );
}
