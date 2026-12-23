"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";

const destinations: Record<string, string> = {
  president: "mahfuz",
  engineer: "sourav",
  members: "members",
  join: "register",
};

export default function FaqSection({ locale, copy }: { locale: Locale; copy: Dictionary["sections"]["faq"] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section id="faq" className="club-width club-block grid items-start gap-4 lg:grid-cols-[1fr_1.65fr] lg:gap-20">
      <div className="club-heading" data-reveal>
        <span className="club-label">{copy.label}</span>
        <h2 className="club-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <div className="questions" data-reveal>
        {copy.items.map(({ id, question, paragraphs, stats, link }) => {
          const open = id === openId;
          return (
            <div key={id} className="question">
              <h3>
                <button type="button" onClick={() => setOpenId(open ? null : id)}
                  aria-expanded={open} aria-controls={`answer-${id}`}>
                  {question}<Plus aria-hidden size={21} />
                </button>
              </h3>
              <div id={`answer-${id}`} className="answer" inert={!open}>
                <div className="min-h-0 overflow-hidden">
                  <div className="space-y-3 pb-6">
                    <p>{paragraphs[0]}</p>
                    {stats && (
                      <dl className="grid grid-cols-3 gap-2">
                        {stats.map(([number, label]) => (
                          <div key={label} className="flex flex-col-reverse justify-end rounded-lg bg-brand-50 p-3">
                            <dt className="text-xs">{label}</dt><dd className="text-xl font-bold text-brand-700">{number}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {paragraphs.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {link && (
                      <Link href={`/${locale}/${destinations[id]}`} className="detail-link">
                        {link}<ArrowUpRight aria-hidden size={16} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
