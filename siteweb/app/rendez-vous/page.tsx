import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Réserver",
};

export default async function RendezVousPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

  return (
    <main style={{ background: "#FFFFFF", color: "#0B0B0B", paddingTop: 76 }}>
      <section
        className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingTop: "clamp(48px, 6vw, 88px)",
          paddingBottom: 48,
          gap: 40,
        }}
      >
        <div className="flex flex-wrap items-end justify-between" style={{ gap: "24px 40px" }}>
          <h1
            className="mn-display m-0 text-balance leading-none"
            style={{ fontSize: "clamp(36px, 5vw, 72px)", color: "#0B0B0B" }}
          >
            Réserver
          </h1>
          <p className="m-0 max-w-[340px] text-[17px] leading-7 text-[#565656]">
            Choisissez, confirmez, venez. Le récapitulatif se met à jour à chaque choix.
          </p>
        </div>
      </section>
      <section
        className="mx-auto box-border w-full max-w-[1440px]"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingBottom: "clamp(40px, 4.6vw, 66px)",
        }}
      >
        <BookingForm initialServiceId={service} />
      </section>
    </main>
  );
}
