const GOLD =
  "linear-gradient(135deg, #F6DE8D 0%, #DDB33A 24%, #C4961C 42%, #F0CF66 58%, #D6AB2B 76%, #B98A14 100%)";

const CARDS = [
  {
    title: "Marbre et or",
    body: "Le lieu dicte le geste. Marbre noir, moulures blanches, touches d’or : un salon pensé pour durer, lisible de Nord Foire jusqu’au reste de Dakar.",
    card: { background: "#0B0B0B", color: "#FFFFFF" },
    iconWrap: { background: GOLD, color: "#0B0B0B" },
    bodyColor: "#D0D0D0",
    icon: (
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 4h10l4 5.5L12 20.5 3 9.5z" />
        <path d="M3 9.5h18M9 9.5l3 11 3-11-3-5.5z" />
      </svg>
    ),
  },
  {
    title: "Un savoir-faire",
    body: "Accueil, diagnostic, geste. Un parcours client clair, du premier regard jusqu’au produit emporté.",
    card: { background: "#DADADA", color: "#0B0B0B" },
    iconWrap: { background: "#0B0B0B", color: "#E3BC49" },
    bodyColor: "#3A3A3A",
    icon: (
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="6.5" r="2.8" />
        <circle cx="6" cy="17.5" r="2.8" />
        <path d="M8.4 8.1L20.5 17M8.4 15.9L20.5 7" />
      </svg>
    ),
  },
  {
    title: "Un savoir-être",
    body: "Chacun se sent à sa place. L’équipe incarne la diversité dakaroise et ouvre le salon à toutes les textures.",
    card: { background: GOLD, color: "#0B0B0B" },
    iconWrap: { background: "#0B0B0B", color: "#E3BC49" },
    bodyColor: "#0B0B0B",
    icon: (
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.4" />
        <path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0M16 4.9a3.4 3.4 0 0 1 0 6.2M18 14.2a6.2 6.2 0 0 1 3.2 5.3" />
      </svg>
    ),
  },
] as const;

export default function Vision({
  title = "Une vision dakaroise du grooming moderne.",
  values,
}: {
  title?: string;
  values?: { title: string; body: string }[];
}) {
  const cards = CARDS.map((card, index) => ({
    ...card,
    title: values?.[index]?.title || card.title,
    body: values?.[index]?.body || card.body,
  }));
  return (
    <section aria-label={title} style={{ background: "#FFFFFF", color: "#0B0B0B" }}>
      <div
        className="mx-auto box-border flex w-full max-w-[1440px] flex-col"
        style={{
          paddingLeft: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingRight: "clamp(20px, calc(14vw - 62px), 140px)",
          paddingTop: "clamp(44px, 5.5vw, 80px)",
          paddingBottom: "clamp(44px, 4.5vw, 64px)",
          gap: "clamp(24px, 3.4vw, 48px)",
        }}
      >
        <h2
          className="m-0 max-w-[1240px] text-balance font-extrabold leading-none tracking-[-0.03em]"
          style={{ fontSize: "clamp(32px, 4.2vw, 60px)" }}
        >
          {title}
        </h2>

        <div className="mn-swipe">
          {cards.map((card) => (
            <article
              key={card.title}
              className="box-border flex min-w-0 flex-col"
              style={{ ...card.card, padding: 26, borderRadius: 32, gap: 22 }}
            >
              <span
                className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full"
                style={card.iconWrap}
              >
                {card.icon}
              </span>
              <div className="flex flex-col" style={{ gap: 8 }}>
                <h3 className="m-0 text-[22px] font-semibold leading-[30px]">{card.title}</h3>
                <p className="m-0 text-pretty text-[15px] leading-6" style={{ color: card.bodyColor }}>
                  {card.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
