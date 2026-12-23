"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";

export type PortraitFrame = { scale: number; translate: string };

interface Props {
  id: "committee" | "media-admin";
  locale: Locale;
  copy: Dictionary["sections"]["committee"];
  people: { id: string; name: string; role: string; image: string; frame?: PortraitFrame }[];
  details: string;
  less: string;
  children?: ReactNode;
}

// Request enough pixels for the visible crop, including full-length photos.
function committeeSizes(scale = 1) {
  return `(min-width: 1280px) ${Math.ceil(192 * scale)}px, (min-width: 768px) ${Math.ceil(15 * scale)}vw, ${Math.ceil(32 * scale)}vw`;
}

export default function PeopleSection({ id, locale, copy, people, details, less, children }: Props) {
  const [expanded, setExpanded] = useState(false);
  const count = people.length.toLocaleString(locale);
  const visible = expanded ? people : people.slice(0, 8);
  const compact = id === "media-admin";
  return (
    <section id={id} className={`club-block ${compact ? "bg-brand-50" : ""}`}>
      <div className="club-width">
        <div className="club-heading flex flex-wrap items-end justify-between gap-5" data-reveal>
          <div>
            <span className="club-label">{copy.label}</span>
            <h2 className="club-title">{copy.title}</h2>
            <p>{copy.intro.replace("{count}", count)}</p>
          </div>
          {children}
        </div>
        <div id={`${id}-people`} className={compact ? "admin-grid" : "committee-grid"}>
          {visible.map((person, i) => (
            <Link key={person.id} href={`/${locale}/${person.id}`} className="club-person"
              data-reveal={i < 8 ? "" : undefined}>
              <div className="portrait">
                <Image
                  alt={person.name}
                  src={person.image}
                  fill
                  style={person.frame}
                  sizes={compact ? "(min-width: 768px) 96px, 80px" : committeeSizes(person.frame?.scale)}
                  unoptimized={person.image.endsWith(".svg")}
                />
              </div>
              <div className="person-info">
                <h3>{person.name}</h3>
                <p>{person.role}</p>
                <span className="detail-link">
                  <span className={compact ? "sr-only" : ""}>{details}</span>
                  <ArrowUpRight size={18} aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {people.length > 8 && (
          <div className="mt-9 flex justify-center">
            <button className="club-button" type="button" aria-expanded={expanded}
              aria-controls={`${id}-people`} onClick={() => setExpanded(!expanded)}>
              {expanded ? less : copy.all.replace("{count}", count)}
              <ChevronDown size={17} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
