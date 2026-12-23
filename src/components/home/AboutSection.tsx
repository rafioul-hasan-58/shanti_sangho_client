import Image from "next/image";
import { Trophy, Medal, MoonStar } from "lucide-react";
import type { Dictionary } from "@/i18n/getDictionary";

const icons = [Trophy, Medal, MoonStar];

export default function AboutSection({ copy, brand }: { copy: Dictionary["sections"]["about"]; brand: string }) {
  return (
    <section id="about" className="club-block bg-brand-50">
      <div className="club-width">
        <div className="story-layout grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <figure className="story-photo relative overflow-hidden" data-reveal>
            <Image
              src="/images/about/foundation.jpg"
              alt={brand}
              fill
              sizes="(min-width: 1280px) 570px, (min-width: 1024px) 45vw, 92vw"
              className="object-cover"
            />
            <figcaption>
              <strong>{brand}</strong>
              <span>{copy.caption}</span>
            </figcaption>
          </figure>
          <div className="story-text" data-reveal>
            <span className="club-label">{copy.label}</span>
            <h2 className="club-title">{copy.title}</h2>
            {copy.paragraphs.map((text) => <p key={text}>{text}</p>)}
            <ul className="mt-6 grid gap-4 border-t border-brand-900/15 pt-5 sm:grid-cols-3">
              {copy.programs.map(({ name, text }, i) => {
                const Icon = icons[i];
                return (
                  <li key={name} className="flex items-center gap-3 sm:block">
                    <Icon aria-hidden size={22} className="shrink-0 text-brand-600 sm:mb-2" />
                    <div><h3 className="text-sm font-bold">{name}</h3><span className="text-xs text-brand-800">{text}</span></div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <dl className="story-stats grid grid-cols-2 sm:grid-cols-4" data-reveal>
          {copy.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse items-center justify-end">
              <dt>{stat.label}</dt><dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
