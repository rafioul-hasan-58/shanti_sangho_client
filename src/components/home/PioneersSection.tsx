import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Crown } from "lucide-react";
import type { Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";

const slugs = ["harun", "tk_roman", "lutfor"];

export default function PioneersSection({ locale, copy, brand }: {
  locale: Locale;
  copy: Dictionary["sections"];
  brand: string;
}) {
  const { pioneers, details } = copy;
  return (
    <section id="pioneer-of-peace" className="club-width club-block">
      <div className="club-heading centered" data-reveal>
        <span className="club-label">{pioneers.label}</span>
        <h2 className="club-title">{pioneers.title}</h2>
        <p>{pioneers.intro}</p>
      </div>
      <div className="grid grid-cols-2 gap-x-4 sm:gap-x-7 md:grid-cols-3 md:gap-6">
        {pioneers.leaders.map((person, i) => (
          <Link href={`/${locale}/${slugs[i]}`} key={slugs[i]} className="tribute" data-reveal>
            <div className="portrait">
              <Image src={`/images/formar_president/${slugs[i]}.png`} alt={person.name} fill
                sizes="(min-width: 1280px) 380px, (min-width: 768px) 30vw, (min-width: 490px) 132px, 27vw" />
            </div>
            <div className="tribute-info">
              <span className="person-role">
                {i === 0 && <Crown aria-hidden size={16} />}{person.role}
              </span>
              <h3>{person.name}</h3>
              <span className="text-sm text-brand-700">{brand}</span>
              <p>“{person.tribute}”</p>
              <span className="detail-link">{details}<ArrowUpRight aria-hidden size={16} /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
