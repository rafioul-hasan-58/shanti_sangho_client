"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Droplet,
  MapPin,
  Share2,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { PersonDetail } from "@/data/people";
import { allPeople } from "@/data/people";
import { BRAND_NAME_EN, FULL_BRAND_NAME_EN } from "@/lib/constants/site";
import { formatBloodGroupDisplay } from "@/lib/bloodGroup";
import RevealOnScroll from "@/components/common/RevealOnScroll";

interface Props {
  person: PersonDetail;
  relatedPeople?: PersonDetail[];
  locale: Locale;
}

function stripLeadingDecor(text: string): string {
  return text.replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

function splitRoleItem(item: string): { heading?: string; body: string } {
  const match = item.match(/^([^:—]{3,55})(?:\s*[:—]\s+)(.+)$/);
  if (match && match[1] && match[2]) {
    return { heading: match[1].trim(), body: match[2].trim() };
  }
  return { body: item };
}

export default function PersonDetailsView({
  person,
  relatedPeople,
  locale,
}: Props) {
  const isBn = locale === "bn";
  const [copied, setCopied] = useState(false);

  const name = isBn ? person.nameBn : person.nameEn;
  const secondaryName = isBn ? person.nameEn : person.nameBn;
  const role = isBn ? person.roleBn : person.roleEn;
  const rawBadge = isBn ? person.badgeBn : person.badgeEn;
  const eyebrowBadge =
    stripLeadingDecor(rawBadge) ||
    (person.type === "pioneer"
      ? isBn
        ? "শান্তির অগ্রদূত"
        : "Pioneer of Peace"
      : isBn
      ? "কার্যনির্বাহী পরিষদ"
      : "Executive Council");
  const village = isBn ? person.villageBn : person.villageEn;
  const bio = isBn ? person.bioBn : person.bioEn;
  const responsibilities = isBn
    ? person.responsibilitiesBn
    : person.responsibilitiesEn;
  const quote = isBn ? person.quoteBn : person.quoteEn;
  const orgName = isBn ? "সাভারচালা শান্তি সংঘ" : FULL_BRAND_NAME_EN;
  const bloodDisplay = formatBloodGroupDisplay(person.bloodGroup);

  const fallbackRelated = allPeople
    .filter((p) => p.id !== person.id && p.slug !== person.slug)
    .slice(0, 6);
  const otherPeople = (relatedPeople ?? fallbackRelated).filter(
    (p) => p.id !== person.id && p.slug !== person.slug
  );

  const backHref = `/${locale}${
    person.type === "pioneer" ? "#pioneer-of-peace" : "#committee"
  }`;

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-[#17201C] overflow-x-clip">
      {/* Top Editorial Utility & Breadcrumb Strip */}
      <nav
        aria-label={isBn ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
        className="border-b border-[#006B50]/12 bg-[#F7FAF7]/95 backdrop-blur-xs"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            href={backHref}
            className="group inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#006B50] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006B50]"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transform-none" />
            <span className="relative">
              {isBn
                ? person.type === "pioneer"
                  ? "শান্তির অগ্রদূত সেকশনে ফিরুন"
                  : "কার্যনির্বাহী কমিটিতে ফিরুন"
                : person.type === "pioneer"
                ? "Back to Pioneers"
                : "Back to Committee"}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px bg-[#006B50] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 motion-reduce:hidden"
              />
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <ol className="hidden md:flex items-center gap-2 text-xs text-[#52635B]">
              <li>
                <Link
                  href={`/${locale}`}
                  className="hover:text-[#006B50] transition-colors"
                >
                  {isBn ? "হোম" : "Home"}
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#B38B3F]">
                /
              </li>
              <li>
                <Link
                  href={backHref}
                  className="hover:text-[#006B50] transition-colors"
                >
                  {person.type === "pioneer"
                    ? isBn
                      ? "শান্তির অগ্রদূত"
                      : "Pioneers"
                    : isBn
                    ? "কমিটি"
                    : "Committee"}
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#B38B3F]">
                /
              </li>
              <li
                aria-current="page"
                className="font-semibold text-[#17201C] truncate max-w-[180px]"
              >
                {name}
              </li>
            </ol>

            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={isBn ? "প্রোফাইল লিংক কপি করুন" : "Copy profile link"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#006B50]/20 bg-white/80 hover:border-[#006B50] hover:bg-white text-[11px] font-semibold text-[#006B50] transition-all duration-200 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#006B50]" />
                  <span>{isBn ? "কপি হয়েছে" : "Copied"}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {isBn ? "শেয়ার" : "Share"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Editorial Hero Header */}
      <header className="relative bg-[#EFF5EF] border-b border-[#006B50]/12 overflow-hidden">
        {/* Subtle Decorative Sage & Antique Gold Background Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(0,107,80,0.07),transparent_52%),radial-gradient(circle_at_14%_85%,rgba(179,139,63,0.06),transparent_48%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#B38B3F]/45 to-transparent"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-14 items-center">
            {/* Portrait Column */}
            <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-start">
              <div className="relative w-full max-w-[240px] sm:max-w-[280px] md:max-w-none animate-editorial-portrait">
                {/* Architectural Offset Hairline Frame */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2.5 rounded-2xl border border-[#B38B3F]/30 pointer-events-none"
                />
                <div
                  className={`relative aspect-[4/5] w-full rounded-xl overflow-hidden shadow-[0_18px_42px_-16px_rgba(0,45,33,0.2)] ring-1 ${
                    person.type === "pioneer"
                      ? "bg-[#DDECE0] ring-[#B38B3F]/45"
                      : "bg-[#E4EFE6] ring-[#006B50]/20"
                  }`}
                >
                  <Image
                    src={person.image}
                    alt={name}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 640px) 240px, (max-width: 768px) 280px, 340px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Editorial Typography & Quote Column */}
            <div className="md:col-span-7 lg:col-span-8 text-center md:text-left min-w-0 animate-editorial-fade-up">
              {/* Role & Pioneer Classification Badge */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full border border-[#006B50]/20 bg-white/75 text-[#006B50]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#B38B3F] shrink-0"
                />
                <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                  {eyebrowBadge}
                </span>
              </div>

              {/* Primary Name & Bengali/Secondary Name */}
              <div className="mt-5">
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-[#17201C] tracking-[-0.025em] leading-[1.08] break-words">
                  {name}
                </h1>
                {secondaryName && secondaryName !== name && (
                  <p className="mt-2 text-lg sm:text-xl font-medium text-[#3B5B4E] tracking-tight">
                    {secondaryName}
                  </p>
                )}
              </div>

              {/* Institutional Affiliation Line */}
              <p className="mt-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#4C655B]">
                {orgName}
              </p>

              {/* Editorial Pull Quote */}
              {quote && (
                <figure className="mt-7 max-w-2xl mx-auto md:mx-0">
                  <blockquote className="relative border-l-2 border-[#B38B3F] pl-5 sm:pl-6 py-0.5 text-left">
                    <span
                      aria-hidden="true"
                      className="block font-serif text-3xl leading-none text-[#B38B3F]/65 -mb-1 select-none"
                    >
                      &ldquo;
                    </span>
                    <p className="text-base sm:text-lg italic text-[#23322C] leading-relaxed font-normal">
                      {quote}
                    </p>
                  </blockquote>
                </figure>
              )}
            </div>
          </div>
        </div>

        {/* Profile Information Strip (Single Source of Truth, No Card Clutter) */}
        <div className="relative border-t border-[#006B50]/12 bg-[#F7FAF7]/90">
          <dl className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#006B50]/12">
            <div className="py-4 sm:py-5 pr-3 md:px-6 md:first:pl-0 flex items-start gap-3 min-w-0">
              <Award
                className="w-4 h-4 text-[#006B50] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#557065]">
                  {isBn ? "ক্লাবে পদবি" : "Designation"}
                </dt>
                <dd className="mt-0.5 text-sm sm:text-[15px] font-semibold text-[#17201C] break-words">
                  {role}
                </dd>
              </div>
            </div>

            <div className="py-4 sm:py-5 pl-3 md:px-6 flex items-start gap-3 min-w-0">
              <CalendarDays
                className="w-4 h-4 text-[#B38B3F] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#557065]">
                  {isBn ? "যোগদানের বছর" : "Joined"}
                </dt>
                <dd className="mt-0.5 text-sm sm:text-[15px] font-semibold text-[#17201C] break-words">
                  {person.joiningYear || (isBn ? "তথ্য নেই" : "N/A")}
                </dd>
              </div>
            </div>

            <div className="py-4 sm:py-5 pr-3 md:px-6 flex items-start gap-3 min-w-0">
              <Droplet
                className="w-4 h-4 text-rose-700 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#557065]">
                  {isBn ? "রক্তের গ্রুপ" : "Blood Group"}
                </dt>
                <dd className="mt-0.5 text-sm sm:text-[15px] font-semibold text-[#17201C]">
                  {bloodDisplay}
                </dd>
              </div>
            </div>

            <div className="py-4 sm:py-5 pl-3 md:px-6 md:last:pr-0 flex items-start gap-3 min-w-0">
              <MapPin
                className="w-4 h-4 text-[#006B50] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#557065]">
                  {isBn ? "গ্রাম / এলাকা" : "Village"}
                </dt>
                <dd className="mt-0.5 text-sm sm:text-[15px] font-semibold text-[#17201C] break-words">
                  {village}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </header>

      {/* Main Editorial Article & Directory Content */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
        {/* Section 01: Biography & Leadership Journey */}
        {bio && (
          <RevealOnScroll>
            <section
              aria-labelledby="biography-heading"
              className="py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
              <div className="lg:col-span-4 lg:sticky lg:top-24">
                <span className="text-xs font-mono font-bold tracking-[0.22em] text-[#B38B3F]">
                  01
                </span>
                <h2
                  id="biography-heading"
                  className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#17201C] tracking-tight leading-snug"
                >
                  {isBn
                    ? "অভিভাষণ ও নেতৃত্বের ইতিবৃত্ত"
                    : "Biography & Leadership Journey"}
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-4 flex items-center gap-1.5"
                >
                  <span className="h-[2px] w-12 bg-[#006B50]" />
                  <span className="h-[2px] w-4 bg-[#B38B3F]" />
                </div>
                <p className="mt-4 text-xs sm:text-sm text-[#52635B] leading-relaxed">
                  {isBn
                    ? `সাভারচালা শান্তি সংঘের পথচলায় ${name}-এর অবদান ও নেতৃত্ব`
                    : `Leadership archive of ${name} at ${BRAND_NAME_EN}`}
                </p>
              </div>

              <article className="lg:col-span-8 max-w-[66ch]">
                {renderFormattedBio(bio)}
              </article>
            </section>
          </RevealOnScroll>
        )}

        {/* Section 02: Key Roles & Responsibilities (Editorial Timeline) */}
        {responsibilities.length > 0 && (
          <RevealOnScroll>
            <section
              aria-labelledby="responsibilities-heading"
              className="border-t border-[#006B50]/12 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
              <div className="lg:col-span-4">
                <span className="text-xs font-mono font-bold tracking-[0.22em] text-[#B38B3F]">
                  02
                </span>
                <h2
                  id="responsibilities-heading"
                  className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#17201C] tracking-tight leading-snug"
                >
                  {isBn
                    ? "প্রধান দায়িত্ব ও সাংগঠনিক অবদান"
                    : "Key Roles & Responsibilities"}
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-4 flex items-center gap-1.5"
                >
                  <span className="h-[2px] w-12 bg-[#006B50]" />
                  <span className="h-[2px] w-4 bg-[#B38B3F]" />
                </div>
              </div>

              <ol className="lg:col-span-8 relative">
                {responsibilities.map((item, idx) => {
                  const { heading, body } = splitRoleItem(item);
                  const stepLabel = String(idx + 1).padStart(2, "0");
                  const isLast = idx === responsibilities.length - 1;

                  return (
                    <li
                      key={`${stepLabel}-${item.slice(0, 24)}`}
                      className={`group relative pl-11 sm:pl-14 ${
                        isLast ? "pb-0" : "pb-7 sm:pb-8"
                      }`}
                    >
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[15px] sm:left-[19px] top-9 bottom-0 w-px bg-[#006B50]/18"
                        />
                      )}

                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0.5 w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-[#B38B3F]/45 bg-[#F7FAF7] text-[#006B50] group-hover:bg-[#006B50] group-hover:border-[#006B50] group-hover:text-white flex items-center justify-center font-mono text-xs font-bold transition-colors duration-300"
                      >
                        {stepLabel}
                      </span>

                      <div className="pt-1 pb-6 border-b border-[#006B50]/10 group-last:border-b-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none">
                        {heading && (
                          <h3 className="text-sm sm:text-base font-bold text-[#17201C] mb-1">
                            {heading}
                          </h3>
                        )}
                        <p className="text-sm sm:text-[16px] text-[#283630] leading-relaxed">
                          {body}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </RevealOnScroll>
        )}

        {/* Section 03: Explore More Leaders */}
        {otherPeople.length > 0 && (
          <RevealOnScroll>
            <section
              aria-labelledby="more-leaders-heading"
              className="border-t border-[#006B50]/12 pt-12 sm:pt-16 space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-mono font-bold tracking-[0.22em] text-[#B38B3F]">
                    03
                  </span>
                  <h2
                    id="more-leaders-heading"
                    className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#17201C] tracking-tight"
                  >
                    {isBn ? "আরও নেতৃবৃন্দ ও অগ্রদূত" : "Explore More Leaders"}
                  </h2>
                </div>

                <Link
                  href={`/${locale}#pioneer-of-peace`}
                  className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#006B50] self-start sm:self-auto"
                >
                  <span className="relative">
                    {isBn ? "সকল শান্তির অগ্রদূত দেখুন" : "View All Pioneers"}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-[#006B50] origin-left scale-x-100 group-hover:bg-[#B38B3F] transition-colors duration-300"
                    />
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-8">
                {otherPeople.map((other) => {
                  const otherName = isBn ? other.nameBn : other.nameEn;
                  const otherRole = isBn ? other.roleBn : other.roleEn;

                  return (
                    <Link
                      key={other.id}
                      href={`/${locale}/${other.slug}`}
                      className="group block min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006B50] rounded-xl"
                    >
                      <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-[#E5EFE7] ring-1 ring-[#006B50]/12 group-hover:ring-[#006B50]/45 transition-all duration-300">
                        <Image
                          src={other.image}
                          alt={otherName}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 44vw, (max-width: 1024px) 28vw, 180px"
                          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                        />
                      </div>

                      <div className="mt-3 space-y-0.5">
                        <h3 className="text-sm font-bold text-[#17201C] group-hover:text-[#006B50] transition-colors line-clamp-1">
                          {otherName}
                        </h3>
                        <p className="text-xs text-[#52635B] font-medium line-clamp-1">
                          {otherRole}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </RevealOnScroll>
        )}
      </main>
    </div>
  );
}

function renderFormattedBio(text: string) {
  const paragraphs = text.split(/\n\n+/);

  return (
    <div className="space-y-6 font-sans">
      {paragraphs.map((paragraph, pIdx) => {
        const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
        const isLead = pIdx === 0;

        return (
          <p
            key={pIdx}
            className={
              isLead
                ? "text-base sm:text-[18.5px] text-[#17201C] leading-[1.82] font-medium"
                : "text-[15px] sm:text-[16.5px] text-[#283630] leading-[1.85]"
            }
          >
            {parts.map((part, idx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong
                    key={idx}
                    className="font-bold text-[#006B50] bg-[#006B50]/[0.06] px-1 py-0.5 rounded-[3px]"
                  >
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return part;
            })}
          </p>
        );
      })}
    </div>
  );
}
