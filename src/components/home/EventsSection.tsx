import type { Dictionary } from "@/i18n/getDictionary";
import { Trophy, Medal, MoonStar } from "lucide-react";

const icons = [Trophy, Medal, MoonStar];

export default function EventsSection({ copy }: { copy: Dictionary["sections"]["events"] }) {
  return (
    <section id="spl" className="club-block events">
      <div className="club-width relative">
        <svg viewBox="0 0 500 360" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="pitch-lines">
          <rect x="1" y="1" width="498" height="358" rx="3" />
          <path d="M250 1V359 M1 71H80V289H1 M499 71H420V289H499 M1 134H28V226H1 M499 134H472V226H499" />
          <path d="M80 140Q128 180 80 220M420 140Q372 180 420 220" />
          <circle cx="250" cy="180" r="58" /><circle cx="250" cy="180" r="4" />
        </svg>
        <div className="club-heading relative" data-reveal>
          <span className="club-label">{copy.label}</span>
          <h2 className="club-title">{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <div className="events-list relative grid md:grid-cols-3">
          {copy.items.map((event, i) => {
            const Icon = icons[i];
            return (
              <article key={event.title} data-reveal>
                <div className="flex items-center justify-between">
                  <Icon size={34} strokeWidth={1.7} aria-hidden />
                  <span className="event-number" aria-hidden>{event.number}</span>
                </div>
                <span className="event-category">{event.category}</span>
                <h3>{event.title}</h3>
                <p>{event.text}</p>
                <strong>{event.tag}</strong>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
