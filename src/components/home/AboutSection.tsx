import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { PersonDetail } from "@/data/people";
import { allPeople } from "@/data/people";
import { BRAND_NAME_EN, FULL_BRAND_NAME_EN } from "@/lib/constants/site";
import RevealOnScroll from "@/components/common/RevealOnScroll";
import ParallaxFrame from "@/components/common/ParallaxFrame";

interface AboutSectionProps {
  locale: Locale;
  leaders?: PersonDetail[];
}

export default function AboutSection({ locale, leaders }: AboutSectionProps) {
  const isBn = locale === "bn";
  const pool = leaders && leaders.length > 0 ? leaders : allPeople;

  const founder =
    pool.find((p) => p.slug === "harun" || p.id === "harun") ?? pool[0];
  const stewards = pool
    .filter(
      (p) =>
        p.slug !== founder?.slug &&
        (p.type === "pioneer" || p.slug === "mahfuz")
    )
    .slice(0, 3);

  const values = [
    {
      icon: Compass,
      title: isBn ? "তারুণ্য ও শৃঙ্খলা" : "Youth & Purpose",
      desc: isBn
        ? "যুবসমাজকে ইতিবাচক কাজ ও সুস্থ নেতৃত্বে সম্পৃক্ত রাখা।"
        : "Guiding local youth toward positive teamwork and civic responsibility.",
    },
    {
      icon: ShieldCheck,
      title: isBn ? "সুস্থ ক্রীড়া সংস্কৃতি" : "Sporting Integrity",
      desc: isBn
        ? "মাঠে খেলাধুলার প্রাণবন্ত, শৃঙ্খল ও প্রতিভামুখী পরিবেশ গড়া।"
        : "Nurturing healthy athletics and local sporting talent year-round.",
    },
    {
      icon: HeartHandshake,
      title: isBn ? "ভ্রাতৃত্ব ও মানবিকতা" : "Brotherhood & Care",
      desc: isBn
        ? "রক্তদান কর্মসূচি, সামাজিক সহায়তা ও মানুষের পাশে দাঁড়ানো।"
        : "Strengthening community bonds through blood donation and welfare.",
    },
  ];

  const founderName = founder ? (isBn ? founder.nameBn : founder.nameEn) : "";
  const founderAltName = founder ? (isBn ? founder.nameEn : founder.nameBn) : "";
  const founderRole = founder ? (isBn ? founder.roleBn : founder.roleEn) : "";
  const founderQuote = founder ? (isBn ? founder.quoteBn : founder.quoteEn) : "";

  return (
    <section
      id="about"
      aria-labelledby="foundation-heading"
      className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 sm:pt-20 scroll-mt-20 overflow-x-clip"
    >
      <div className="relative rounded-[2rem] bg-gradient-to-b from-[#FBFDFB] via-[#F7FAF7] to-[#EFF6F1] border border-[#006B50]/15 p-6 sm:p-10 md:p-14 shadow-[0_20px_50px_-28px_rgba(0,75,55,0.18)]">
        {/* Subtle antique gold top rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#B38B3F]/45 to-transparent"
        />

        {/* Editorial Founding Vision & Layered Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Photography Composition Column */}
          <RevealOnScroll className="lg:col-span-5">
            <div className="relative pb-6 sm:pb-8 pr-0 sm:pr-5">
              {/* Architectural offset gold frame */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-4 left-4 right-0 bottom-2 rounded-2xl border border-[#B38B3F]/35 pointer-events-none"
              />

              <ParallaxFrame
                maxShiftPx={9}
                className="relative aspect-[4/3] lg:aspect-[4/5] rounded-2xl shadow-lg ring-1 ring-[#006B50]/15 bg-[#DCECE0]"
              >
                <Image
                  src="/images/about/foundation.jpg"
                  alt={`${FULL_BRAND_NAME_EN} Foundation`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#08241B]/70 via-[#08241B]/10 to-transparent"
                />
              </ParallaxFrame>

              {/* Founding Year Stamp */}
              <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7FAF7]/95 backdrop-blur-xs border border-[#B38B3F]/45 shadow-sm">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#B38B3F]"
                />
                <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0E3124]">
                  {isBn ? "প্রতিষ্ঠা · ২০০৭" : "Est. 2007 · Shavarchala"}
                </span>
              </div>

              {/* Companion Layered Detail Photo */}
              <div className="hidden sm:block absolute -bottom-0 right-0 z-10 w-40 md:w-44 aspect-[4/3] rounded-xl overflow-hidden ring-4 ring-[#F7FAF7] shadow-xl border border-[#006B50]/15 group">
                <Image
                  src="/images/hero/slide2.jpg"
                  alt={isBn ? "সাভারচালা শান্তি সংঘের ক্রীড়া মুহূর্ত" : `${BRAND_NAME_EN} community unity`}
                  fill
                  sizes="176px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                />
              </div>
            </div>
          </RevealOnScroll>

          {/* Founding Narrative & Core Principles Column */}
          <RevealOnScroll delayMs={90} className="lg:col-span-7 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-[#006B50]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#B38B3F]"
                />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em]">
                  {isBn ? "সংগঠনের মূল ভিত্তি ও আদর্শ" : "THE FOUNDATION & VISION"}
                </span>
              </div>

              <h2
                id="foundation-heading"
                className="mt-3 font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#12231D] tracking-tight leading-[1.15]"
              >
                {isBn
                  ? "শান্তি, ক্রীড়া ও ভ্রাতৃত্বের এক অবিচল অঙ্গীকার"
                  : "Uniting Youth Through Sport, Character & Peace Since 2007"}
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-[16px] text-[#2B3F36] leading-[1.8] font-sans">
              <p>
                {isBn
                  ? "২০০৭ সালে সাভারচালা এলাকার একদল উদ্যমী তরুণ ও ক্রীড়াপ্রেমীদের হাত ধরে সাভারচালা শান্তি সংঘ প্রতিষ্ঠিত হয়। আমাদের প্রধান লক্ষ্য ছিল স্থানীয় যুবসমাজকে ইতিবাচক কাজে সম্পৃক্ত করা, মাঠে খেলাধুলার সুস্থ পরিবেশ নিশ্চিত করা এবং সমাজে ভ্রাতৃত্ববোধ সুদৃঢ় করা।"
                  : `Established in 2007 by visionary youth and sports enthusiasts in Shavarchala, ${BRAND_NAME_EN} began with a shared dream: creating a healthy sports environment, nurturing athletic talent, and fostering lasting brotherhood in the community.`}
              </p>

              <p>
                {isBn
                  ? "খেলাধুলার পাশাপাশি রক্তদান কর্মসূচি, সামাজিক সহায়তা ও মানুষের পাশে দাঁড়ানো আমাদের অবিচ্ছেদ্য অঙ্গীকার — যা প্রতিটি প্রজন্মকে শৃঙ্খলা, মানবিকতা ও দায়িত্বশীল নেতৃত্বে গড়ে তুলছে।"
                  : `Beyond the playing field, ${FULL_BRAND_NAME_EN} carries forward a lasting commitment to blood donation drives, humanitarian aid, and community welfare—building a disciplined, compassionate foundation for every generation.`}
              </p>
            </div>

            {/* Core Founding Values Hairline Strip */}
            <div className="pt-5 border-t border-[#006B50]/12 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-[#006B50]/12">
              {values.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`${
                      idx === 0
                        ? "sm:pr-5"
                        : idx === 1
                        ? "sm:px-5"
                        : "sm:pl-5"
                    } space-y-1.5`}
                  >
                    <div className="inline-flex items-center gap-2 text-[#006B50]">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#12231D]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#4A6258] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealOnScroll>
        </div>

        {/* Human-Centered Founder & Stewardship Spotlight */}
        {founder && (
          <RevealOnScroll delayMs={140}>
            <div className="mt-12 pt-10 border-t border-[#006B50]/14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Founder Portrait & Identity */}
                <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left">
                  <Link
                    href={`/${locale}/${founder.slug}`}
                    className="group relative w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden bg-[#D5EEDD] ring-1 ring-[#B38B3F]/45 shadow-md shrink-0"
                  >
                    <Image
                      src={founder.image}
                      alt={founderName}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                    />
                  </Link>

                  <div className="min-w-0 space-y-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#B38B3F]">
                      <span>{isBn ? "প্রতিষ্ঠাতা ও অভিভাবক" : "FOUNDING LEADERSHIP SPOTLIGHT"}</span>
                    </span>

                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#12231D] leading-tight">
                        {founderName}
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-[#006B50] mt-0.5">
                        {founderRole} · {founderAltName}
                      </p>
                    </div>

                    {founderQuote && (
                      <blockquote className="border-l-2 border-[#B38B3F]/70 pl-3.5 py-0.5 text-xs sm:text-sm italic text-[#364D44] leading-relaxed text-left">
                        &ldquo;{founderQuote}&rdquo;
                      </blockquote>
                    )}

                    <div className="pt-1">
                      <Link
                        href={`/${locale}/${founder.slug}`}
                        className="group inline-flex items-center gap-1.5 text-xs font-bold text-[#006B50] hover:text-[#004d38]"
                      >
                        <span className="underline underline-offset-4 decoration-[#006B50]/35 group-hover:decoration-[#B38B3F]">
                          {isBn
                            ? "প্রতিষ্ঠাতার সম্পূর্ণ জীবনী পড়ুন"
                            : "Read Founder's Story"}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Fellow Pioneers & Stewardship Links */}
                {stewards.length > 0 && (
                  <div className="lg:col-span-5 lg:border-l lg:border-[#006B50]/12 lg:pl-8 space-y-3">
                    <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#557065] text-center lg:text-left">
                      {isBn
                        ? "অগ্রদূত ও ধারাবাহিক নেতৃত্ব"
                        : "Stewards of the Vision"}
                    </p>

                    <div className="grid grid-cols-1 xs:grid-cols-3 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                      {stewards.map((leader) => {
                        const lName = isBn ? leader.nameBn : leader.nameEn;
                        const lRole = isBn ? leader.roleBn : leader.roleEn;
                        return (
                          <Link
                            key={leader.slug}
                            href={`/${locale}/${leader.slug}`}
                            className="group flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 border border-transparent hover:border-[#006B50]/15 transition-all duration-200"
                          >
                            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#D5EEDD] ring-1 ring-[#006B50]/15 shrink-0">
                              <Image
                                src={leader.image}
                                alt={lName}
                                fill
                                unoptimized
                                sizes="40px"
                                className="object-cover object-top transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs sm:text-sm font-bold text-[#12231D] group-hover:text-[#006B50] transition-colors truncate">
                                {lName}
                              </p>
                              <p className="text-[11px] text-[#557065] truncate">
                                {lRole}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#006B50]/50 group-hover:text-[#006B50] group-hover:translate-x-0.5 transition-all shrink-0 motion-reduce:transform-none" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </RevealOnScroll>
        )}
      </div>
    </section>
  );
}
