import type { Dictionary } from "@/i18n/getDictionary";
import SportMark from "./SportMark";

export default function SportsSection({ copy }: { copy: Dictionary["sections"] }) {
  return (
    <section id="sports" className="club-width club-block sports">
      <div data-reveal>
        <span className="club-label">{copy.sportsLabel}</span>
        <h2 className="club-title">{copy.sportsTitle}</h2>
      </div>
      <ul className="sports-list grid grid-cols-2 lg:grid-cols-4">
        {copy.sports.map((sport, i) => (
          <li key={sport.name} data-reveal>
            <SportMark index={i} />
            <div>
              <h3>{sport.name}</h3>
              <p>{sport.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
