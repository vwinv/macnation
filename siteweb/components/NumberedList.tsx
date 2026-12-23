import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export type NumberedItem = {
  title: string;
  body?: string;
  href?: string;
  n?: string;
};

export default function NumberedList({ items }: { items: NumberedItem[] }) {
  return (
    <ul className="divide-y divide-black/8 dark:divide-white/10">
      {items.map((item, i) => {
        const n = item.n ?? String(i + 1).padStart(2, "0");
        const inner = (
          <>
            <span className="w-10 shrink-0 text-sm font-medium text-gray-400">{n}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">{item.title}</span>
              {item.body ? <span className="mt-1 block text-sm leading-relaxed text-gray-400">{item.body}</span> : null}
            </span>
            {item.href ? (
              <ArrowRight size={20} className="shrink-0 text-foreground transition-transform duration-300 group-hover:translate-x-1" />
            ) : null}
          </>
        );
        return (
          <li key={`${n}-${item.title}`}>
            {item.href ? (
              <Link href={item.href} className="group flex items-center gap-5 py-6 transition-colors hover:text-[#e0b12c] sm:gap-8">
                {inner}
              </Link>
            ) : (
              <div className="flex items-start gap-5 py-6 sm:gap-8">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
