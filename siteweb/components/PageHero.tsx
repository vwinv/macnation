import CatalogImage from "@/components/CatalogImage";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

export default function PageHero({
  kicker,
  title,
  subtitle,
  image,
  plain = false,
  overlay = "default",
}: {
  kicker?: string;
  title?: ReactNode;
  subtitle?: string;
  image?: string;
  plain?: boolean;
  overlay?: "default" | "black-white" | "photo" | "blur";
}) {
  const showImage = Boolean(image) && !plain && overlay !== "black-white";
  const blackWhite = overlay === "black-white";
  const photo = overlay === "photo";
  const blur = overlay === "blur";
  return (
    <header
      className={`relative flex w-full flex-col items-center overflow-hidden px-6 pt-32 text-center ${
        plain
          ? "justify-center bg-white pb-12"
          : blackWhite
            ? "hero-fade-black-white min-h-[70dvh] justify-end pb-20 sm:min-h-[76dvh]"
            : photo
              ? "min-h-[48dvh] justify-end bg-white pb-5 sm:min-h-[54dvh] sm:pb-6"
              : blur
                ? "min-h-[48dvh] justify-center bg-black pb-12 sm:min-h-[54dvh]"
                : "min-h-[48dvh] justify-end bg-white pb-12 sm:min-h-[54dvh]"
      }`}
    >
      {showImage && image ? (
        <>
          <div className="absolute inset-0 z-[1] overflow-hidden">
            <CatalogImage
              src={image}
              alt=""
              priority
              className="z-[1] object-cover object-[50%_42%] ken-burns-slow"
              sizes="100vw"
            />
          </div>
          {blur ? (
            <div className="absolute inset-0 z-[2] bg-black/45 backdrop-blur-sm" />
          ) : photo ? (
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          ) : (
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-background via-background/75 to-black/35" />
          )}
        </>
      ) : null}
      {kicker || title || subtitle ? (
        <div
          className={`z-10 flex flex-col items-center ${
            blur
              ? "absolute inset-0 justify-center px-6"
              : photo
                ? "absolute inset-x-0 bottom-0 px-6 pb-5 sm:pb-6"
                : "relative"
          }`}
        >
          {kicker ? (
            <Reveal>
              <span className="mb-5 rounded-[14px] border-[0.5px] border-[#e0b12c]/40 px-4 py-2 text-sm font-medium tracking-[0.18em] text-black">
                {kicker}
              </span>
            </Reveal>
          ) : null}
          {title ? (
            <Reveal delay={0.08}>
              <h1
                className={`title1 max-w-4xl text-5xl sm:text-6xl md:text-7xl ${
                  blackWhite || photo || blur ? "!text-white" : ""
                }`}
              >
                {title}
              </h1>
            </Reveal>
          ) : null}
          {subtitle ? (
            <Reveal delay={0.16}>
              <p
                className={`mt-6 max-w-[60ch] text-sm leading-relaxed md:text-base ${
                  photo || blur ? "text-white/85" : "text-gray-600"
                }`}
              >
                {subtitle}
              </p>
            </Reveal>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
