import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/motion/Magnetic";
import SplitWords from "@/components/motion/SplitWords";
import type { SiteCtaItem } from "@/lib/site-content";

const DEFAULT_ITEMS: SiteCtaItem[] = [
  { href: "/rendez-vous", kicker: "En tant que client", title: "Prendre rendez-vous", dark: false },
  { href: "/abonnements", kicker: "En tant que membre", title: "Prendre un abonnement", dark: true },
];

export default function JoinCTA({
  title = "L'histoire s'écrit à Dakar",
  items = DEFAULT_ITEMS,
}: {
  title?: string;
  items?: SiteCtaItem[];
  image?: string;
}) {
  return (
    <section className="w-full px-6 py-16 sm:px-10 sm:py-24">
      <div className="mx-auto max-w-[800px] text-center">
        <SplitWords as="h3" text={title} className="title1 text-4xl sm:text-5xl md:text-[3.5rem]" />
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {items
            .filter((item) => !/equipe|career/i.test(item.href))
            .map((item, i) => (
              <Reveal key={item.href} delay={i * 0.08} preset="scale">
                <Magnetic>
                  <Link
                    href={item.href}
                    className={`group inline-flex h-14 items-center gap-3 rounded-full px-7 text-sm font-semibold transition-transform duration-300 hover:-translate-y-0.5 ${
                      item.dark ? "btn-black" : "btn-gold"
                    }`}
                  >
                    {item.title}
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </Magnetic>
              </Reveal>
            ))}
        </div>
      </div>
    </section>
  );
}
