"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

export default function AccountNav({
  className,
  style,
  onClick,
}: {
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  return (
    <Link href="/compte" className={className} style={style} onClick={onClick}>
      Compte
    </Link>
  );
}
