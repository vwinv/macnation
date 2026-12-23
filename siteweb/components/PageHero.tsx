import CatalogImage from "@/components/CatalogImage";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

export default function PageHero({
  kicker,
  title,
  subtitle,
  image,
}: {
  kicker?: string;
  title?: ReactNode;
  subtitle?: string;
  image?: string;
  plain?: boolean;
  overlay?: "default" | "black-white" | "photo" | "blur";
}) {
  return (
    <header className="relative flex w-full flex-col items-center bg-background px-6 pb-10 pt-32 text-center sm:pb-14 sm:pt-40">
      {kicker ? (
        <Reveal>
          <p className="mb-5 text-[11px] font-medium tracking-[0.32em] text-[#e0b12c]">{kicker}</p>
        </Reveal>
      ) : null}
      {title ? (
        <Reveal delay={0.08}>
          <h1 className="title1 max-w-[18ch] text-[42px] sm:max-w-4xl sm:text-[56px] md:text-[64px]">{title}</h1>
        </Reveal>
      ) : null}
      {subtitle ? (
        <Reveal delay={0.16}>
          <p className="mt-5 max-w-[52ch] text-sm leading-relaxed text-gray-400 md:text-base">{subtitle}</p>
        </Reveal>
      ) : null}
      {image ? (
        <Reveal delay={0.2} preset="clip" className="mt-10 w-full max-w-[1100px] sm:mt-12">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.6rem] sm:rounded-[2rem]">
            <CatalogImage src={image} alt="" priority className="object-cover object-[50%_42%]" sizes="100vw" />
          </div>
        </Reveal>
      ) : null}
    </header>
  );
}
