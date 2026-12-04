import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Flame,
  HeartHandshake,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { PersonDetail } from "@/data/people";
import { allPeople } from "@/data/people";
import { BRAND_NAME_EN, FULL_BRAND_NAME_EN } from "@/lib/constants/site";
import RevealOnScroll from "@/components/common/RevealOnScroll";
import CountUpNumber from "@/components/common/CountUpNumber";
import ParallaxFrame from "@/components/common/ParallaxFrame";

interface HeritageEventsSectionProps {
  locale: Locale;
  leaders?: PersonDetail[];
}

export default function HeritageEventsSection({
  locale,
  leaders,
}: HeritageEventsSectionProps) {
  const isBn = locale === "bn";
  const pool = leaders && leaders.length > 0 ? leaders : allPeople;

  const findLeader = (slug: string) =>
    pool.find((p) => p.slug === slug || p.id === slug);

  const harun = findLeader("harun");
  const roman = findLeader("tk_roman");
  const lutfor = findLeader("lutfor");
  const mahfuz = findLeader("mahfuz");

  const milestones = [
    {
      era: isBn ? "২০০৭ · শুভ সূচনা" : "2007 · Founding Era",
      title: isBn
        ? "সংগঠনের জন্ম ও মূল গঠনতন্ত্র প্রণয়ন"
        : "Establishment & Club Constitution",
      desc: isBn
        ? "সাভারচালায় প্রতিষ্ঠাতা সভাপতি হারুন শেখ ও উদ্যমী তরুণদের হাত ধরে যাত্রা শুরু; শৃঙ্খলা, ক্রীড়া নীতিমালা ও ঐতিহাসিক এসপিএল আসরের ভিত্তি স্থাপন।"
        : `Founded in Shavarchala under Founder President ${
            harun?.nameEn ?? "Harun Sheikh"
          }, establishing the club constitution, sporting ethics, and the inaugural SPL tradition.`,
      links: harun ? [harun] : [],
    },
    {
      era: isBn ? "ধারাবাহিক নেতৃত্ব" : "Successive Leadership",
      title: isBn
        ? "এসপিএল, জিপিএল ও সামাজিক কল্যাণের বিস্তার"
        : "Expanding SPL, GPL Cricket & Community Welfare",
      desc: isBn
        ? "তানভীর খোরশেদ রোমান ও লুৎফর রহমান সহ প্রাক্তন সভাপতিদের নেতৃত্বে ক্রিকেট ও ফুটবল টুর্নামেন্ট, বাৎসরিক ওয়াজ মাহফিল এবং এলাকার মানুষের কল্যাণমূলক কার্যক্রম সুদৃঢ় হয়।"
        : `Through successive terms led by Former Presidents ${
            roman?.nameEn ?? "Tanvir Khorshed Roman"
          } and ${
            lutfor?.nameEn ?? "Lutfor Rahman"
          }, SPL cricket and football formats expanded alongside GPL cricket and annual community welfare.`,
      links: [roman, lutfor].filter((x): x is PersonDetail => Boolean(x)),
    },
    {
      era: isBn ? "প্রতি বছর · ৩টি প্রধান আসর" : "Annual Calendar · Continuous",
      title: isBn
        ? "১৯+ বছরের অবিচ্ছিন্ন ক্রীড়া ও সাংস্কৃতিক ঐতিহ্য"
        : "19+ Years of Signature Seasonal Programs",
      desc: isBn
        ? "গ্রীষ্মে ফুটবল ও শীতে ক্রিকেট এসপিএল, সব বয়সের অংশগ্রহণে বাৎসরিক ক্রীড়া উৎসব এবং নৈতিক ও ধর্মীয় সম্প্রীতির বাৎসরিক ওয়াজ মাহফিল নিয়মিতভাবে অনুষ্ঠিত হয়ে আসছে।"
        : "Every season brings the village together through summer football, winter SPL cricket, all-ages annual athletic festivals, and the Annual Waz Mahfil.",
      links: [],
    },
    {
      era: isBn ? "বর্তমান অধ্যায়" : "Modern Era · Present",
      title: isBn
        ? "আধুনিকায়ন ও ডিজিটাল ক্লাব পোর্টাল"
        : "Modernization & Digital Community Archive",
      desc: isBn
        ? "বর্তমান সভাপতি মাহফুজুর রহমান ও কার্যনির্বাহী পরিষদের উদ্যোগে সদস্য ডিরেক্টরি, স্বচ্ছ তহবিল ব্যবস্থাপনা এবং ক্লাবের সমৃদ্ধ ইতিহাস অনলাইনে সংরক্ষিত হচ্ছে।"
        : `Under President ${
            mahfuz?.nameEn ?? "Mahfojor Rahman"
          } and the Executive Council, member records, transparent finances, and club heritage are preserved digitally for the next generation.`,
      links: mahfuz ? [mahfuz] : [],
    },
  ];

  const signatureEvents = [
    {
      num: isBn ? "০১" : "01",
      tag: isBn ? "গ্রীষ্ম ও শীতকালীন আসর" : "Summer & Winter Seasons",
      title: isBn
        ? "সাভারচালা প্রিমিয়ার লিগ (এসপিএল)"
        : "Shavarchala Premier League (SPL)",
      subtitle: isBn ? "ফুটবল ও ক্রিকেট" : "Football & Cricket",
      desc: isBn
        ? "শান্তি সংঘের সবচেয়ে রোমাঞ্চকর টুর্নামেন্ট। গ্রীষ্মকালে ফুটবল এবং শীতকালে প্রিমিয়ার ক্রিকেট টুর্নামেন্টে বিভিন্ন এলাকার দল অংশগ্রহণ করে।"
        : `${BRAND_NAME_EN}'s premier sporting event—featuring exhilarating summer football and winter cricket championships with local teams.`,
      image: "/images/hero/slide1.jpg",
      icon: Trophy,
    },
    {
      num: isBn ? "০২" : "02",
      tag: isBn ? "সার্বজনীন উৎসব" : "All-Ages Festival",
      title: isBn
        ? "বাৎসরিক ক্রীড়া প্রতিযোগিতা"
        : "Annual Cultural & Sports Program",
      subtitle: isBn ? "অ্যাথলেটিক্স ও যেমন-খুশি-তেমন-সাজো" : "Athletics & Traditional Games",
      desc: isBn
        ? "গ্রামের শিশু, কিশোর, তরুণ ও প্রবীণ সহ সব বয়সের মানুষের অংশগ্রহণে অনুষ্ঠিত হয় বার্ষিক অ্যাথলেটিক্স, দৌড়, যেমন-খুশি-তেমন-সাজো ও ঐতিহ্যবাহী খেলা।"
        : "A vibrant community gathering of sprints, athletics, creative costume showcases, and traditional games uniting children, youth, and elders.",
      image: "/images/hero/slide2.jpg",
      icon: Flame,
    },
    {
      num: isBn ? "০৩" : "03",
      tag: isBn ? "নৈতিক ও আধ্যাত্মিক আয়োজন" : "Spiritual & Moral Gathering",
      title: isBn ? "বাৎসরিক ওয়াজ মাহফিল" : "Annual Waz Mahfil",
      subtitle: isBn ? "শান্তি, নৈতিকতা ও সম্প্রীতি" : "Faith, Guidance & Harmony",
      desc: isBn
        ? "এলাকায় ধর্মীয় সম্প্রীতি, নৈতিক শিক্ষা, শান্তি ও যুবসমাজকে সঠিক পথে উদ্বুদ্ধ করতে প্রতি বছর প্রখ্যাত আলেমদের উপস্থিতিতে ওয়াজ মাহফিল অনুষ্ঠিত হয়।"
        : "An annual assembly with respected Islamic scholars encouraging faith, moral character, youth guidance, and lasting peace across the village.",
      image: "/images/about/foundation.jpg",
      icon: Sparkles,
    },
  ];

  return (
    <section
      id="spl"
      aria-labelledby="heritage-heading"
      className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 sm:pt-20 scroll-mt-20 overflow-x-clip"
    >
      <div className="relative rounded-[2rem] bg-gradient-to-b from-[#07291E] via-[#0B3929] to-[#07261C] text-[#F4FAF6] border border-[#1E5B45] shadow-[0_28px_64px_-24px_rgba(4,28,20,0.55)] overflow-hidden">
        {/* Subtle Editorial Radial Backdrop (Clean, Non-Distracting) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(212,175,106,0.09),transparent_48%),radial-gradient(circle_at_85%_75%,rgba(167,243,208,0.07),transparent_52%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF6A]/65 to-transparent"
        />

        <div className="relative z-10 p-6 sm:p-10 md:p-14 space-y-14 sm:space-y-16">
          {/* 1. Editorial Hero Showcase: 19+ Years + Large Historical Photograph */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Counter & Narrative */}
            <RevealOnScroll className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.07] border border-[#D4AF6A]/35 text-[#D4AF6A]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rotate-45 bg-[#D4AF6A]"
                />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em]">
                  {isBn ? "২০০৭ থেকে ঐতিহ্যবাহী পথচলা" : "HERITAGE ARCHIVE · SINCE 2007"}
                </span>
              </div>

              {/* Monumental 19+ Counter Callout */}
              <div className="flex items-end gap-4 pb-5 border-b border-white/15">
                <CountUpNumber
                  target={19}
                  suffix="+"
                  useBengaliNumerals={isBn}
                  className="font-display text-6xl sm:text-7xl lg:text-[5.25rem] font-black tracking-tight text-[#D4AF6A] leading-none"
                />
                <div className="pb-1.5 space-y-0.5">
                  <span className="block text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#A7F3D0]">
                    {isBn ? "বছরের" : "Years of"}
                  </span>
                  <span className="block text-sm sm:text-base font-bold text-white">
                    {isBn ? "গৌরবময় ঐতিহ্য ও আয়োজন" : "Heritage & Events"}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h2
                  id="heritage-heading"
                  className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-white leading-tight tracking-tight"
                >
                  {isBn
                    ? "এসপিএল ও আমাদের বাৎসরিক ৩টি প্রধান ঐতিহ্যবাহী আয়োজন"
                    : "SPL & Three Signature Annual Traditions"}
                </h2>

                <p className="text-sm sm:text-[15.5px] text-[#D7EDE2] leading-[1.8] font-sans">
                  {isBn
                    ? "সাভারচালা শান্তি সংঘ বিগত ১৯+ বছর ধরে প্রতি বছর নিয়মিত ৩টি প্রধান বাৎসরিক কর্মসূচি উৎসবমুখর পরিবেশে আয়োজন করে আসছে — এসপিএল (SPL), বাৎসরিক ক্রীড়া প্রতিযোগিতা এবং বাৎসরিক ওয়াজ মাহফিল।"
                    : `For over 19+ years, ${FULL_BRAND_NAME_EN} has consistently organized three signature annual programs—the SPL Premier League, the Annual Sports Program, and the Annual Waz Mahfil—keeping unity and community pride alive across generations.`}
                </p>
              </div>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="#heritage-timeline"
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF6A] hover:bg-[#e1be7c] text-[#07261C] text-xs sm:text-sm font-extrabold tracking-wide shadow-md transition-all duration-300"
                >
                  <span>
                    {isBn ? "আমাদের পথচলা দেখুন" : "Explore Our Journey"}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
                </Link>

                <Link
                  href={`/${locale}#pioneer-of-peace`}
                  className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#A7F3D0] hover:text-white transition-colors"
                >
                  <span className="underline underline-offset-4 decoration-[#A7F3D0]/40 group-hover:decoration-[#D4AF6A]">
                    {isBn ? "অগ্রদূতদের ইতিহাস" : "Discover Pioneers"}
                  </span>
                </Link>
              </div>
            </RevealOnScroll>

            {/* Layered Historical Photography Element */}
            <RevealOnScroll delayMs={100} className="lg:col-span-7">
              <div className="relative pb-6 sm:pb-10">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2.5 rounded-2xl border border-[#D4AF6A]/25 pointer-events-none"
                />

                <ParallaxFrame
                  maxShiftPx={12}
                  className="relative aspect-[16/10] rounded-2xl shadow-2xl ring-1 ring-white/15 bg-[#0A3527]"
                >
                  <Image
                    src="/images/hero/slide1.jpg"
                    alt={
                      isBn
                        ? "সাভারচালা শান্তি সংঘের ঐতিহাসিক ক্রীড়া আয়োজন"
                        : `${FULL_BRAND_NAME_EN} heritage event photography`
                    }
                    fill
                    sizes="(max-width: 1024px) 100vw, 56vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#051B14]/85 via-[#051B14]/15 to-transparent"
                  />
                </ParallaxFrame>

                {/* Caption Overlay anchored cleanly bottom-right */}
                <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-14 sm:right-5 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#061F17]/90 backdrop-blur-sm border border-[#D4AF6A]/35 text-[11px] font-semibold text-[#E8F6EE]">
                  <Calendar
                    className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {isBn
                      ? "২০০৭ – বর্তমান · সাভারচালা, গাজীপুর"
                      : "2007 – Present · Shavarchala Community Field"}
                  </span>
                </div>

                {/* Layered Secondary Photograph Card on Tablet/Desktop */}
                <div className="hidden sm:block absolute bottom-0 left-5 z-10 w-44 md:w-52 aspect-[16/10] rounded-xl overflow-hidden ring-4 ring-[#093224] shadow-2xl border border-white/15 group">
                  <Image
                    src="/images/hero/slide2.jpg"
                    alt={isBn ? "এসপিএল ও ক্রীড়া উৎসব" : "SPL & Annual Sports celebration"}
                    fill
                    sizes="208px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent"
                  />
                  <span className="absolute bottom-2 left-2.5 text-[10px] font-bold uppercase tracking-wider text-white/95">
                    {isBn ? "এসপিএল ও মিলনমেলা" : "SPL & Sports Spirit"}
                  </span>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* 2. Scroll-Animated Historical Timeline */}
          <div
            id="heritage-timeline"
            className="pt-10 border-t border-white/12 scroll-mt-24"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <RevealOnScroll className="lg:col-span-4 space-y-3">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#D4AF6A]">
                  {isBn ? "ইতিহাসের মাইলফলক" : "HISTORICAL TIMELINE"}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug">
                  {isBn
                    ? "২০০৭ থেকে প্রজন্ম থেকে প্রজন্মে অগ্রযাত্রা"
                    : "Milestones Across Generations"}
                </h3>
                <div aria-hidden="true" className="flex items-center gap-1.5 pt-1">
                  <span className="h-[2px] w-12 bg-[#A7F3D0]" />
                  <span className="h-[2px] w-4 bg-[#D4AF6A]" />
                </div>
                <p className="text-xs sm:text-sm text-[#B7DDD0] leading-relaxed">
                  {isBn
                    ? "প্রতিষ্ঠাকালীন স্বপ্ন থেকে শুরু করে নিয়মিত বার্ষিক আয়োজন ও আধুনিক ডিজিটাল অভিযাত্রার সংক্ষিপ্ত ইতিহাস।"
                    : "How founding ideals evolved into unbroken seasonal traditions and modern community stewardship."}
                </p>
              </RevealOnScroll>

              <ol className="lg:col-span-8 relative">
                {milestones.map((item, idx) => {
                  const isLast = idx === milestones.length - 1;
                  return (
                    <li key={item.era} className="relative pl-9 sm:pl-12">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[11px] sm:left-[13px] top-6 bottom-0 w-px bg-gradient-to-b from-[#D4AF6A]/65 via-[#A7F3D0]/30 to-white/10"
                        />
                      )}

                      <RevealOnScroll delayMs={idx * 70}>
                        <div className="group pb-8 last:pb-0">
                          {/* Milestone Node */}
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#07291E] border border-[#D4AF6A]/70 flex items-center justify-center transition-colors duration-300 group-hover:bg-[#D4AF6A]"
                          >
                            <span className="w-2 h-2 rounded-full bg-[#D4AF6A] group-hover:bg-[#07291E] transition-colors" />
                          </span>

                          <div className="pb-6 border-b border-white/10 group-last:border-b-0">
                            <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-[#D4AF6A]">
                              {item.era}
                            </span>
                            <h4 className="mt-1 text-base sm:text-lg font-bold text-white">
                              {item.title}
                            </h4>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#CDE7DA] leading-relaxed">
                              {item.desc}
                            </p>

                            {item.links.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {item.links.map((leader) => (
                                  <Link
                                    key={leader.slug}
                                    href={`/${locale}/${leader.slug}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-[#E8F6EE] transition-colors"
                                  >
                                    <span>
                                      {isBn ? leader.nameBn : leader.nameEn}
                                    </span>
                                    <ArrowRight className="w-3 h-3 text-[#D4AF6A]" />
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </RevealOnScroll>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* 3. Signature Annual Events & Photo Gallery Showcase */}
          <div className="pt-10 border-t border-white/12 space-y-7">
            <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#A7F3D0]">
                  {isBn ? "বাৎসরিক ৩টি প্রধান আয়োজন" : "SIGNATURE ANNUAL TRADITIONS"}
                </span>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                  {isBn
                    ? "ক্রীড়া, সংস্কৃতি ও সামাজিক সম্প্রীতির মিলনমেলা"
                    : "Tournaments, Village Festivals & Spiritual Gatherings"}
                </h3>
              </div>

              <Link
                href={`/${locale}/members`}
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#D4AF6A] hover:text-white transition-colors self-start sm:self-auto"
              >
                <span>
                  {isBn ? "ক্লাব সদস্য ডিরেক্টরি" : "Meet Community Members"}
                </span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
              </Link>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {signatureEvents.map((ev, idx) => {
                const Icon = ev.icon;
                return (
                  <RevealOnScroll key={ev.num} delayMs={idx * 80}>
                    <article className="group h-full flex flex-col rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/12 hover:border-[#D4AF6A]/45 overflow-hidden transition-all duration-300">
                      {/* Event Photograph */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#062017]">
                        <Image
                          src={ev.image}
                          alt={ev.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#07261C] via-[#07261C]/20 to-transparent"
                        />
                        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#061F17]/85 backdrop-blur-xs border border-[#D4AF6A]/40 text-[10px] font-bold uppercase tracking-wider text-[#D4AF6A]">
                          <Icon className="w-3 h-3" aria-hidden="true" />
                          <span>{ev.tag}</span>
                        </div>
                        <span className="absolute bottom-2.5 right-3.5 font-mono text-xs font-bold tracking-widest text-white/75">
                          {ev.num}
                        </span>
                      </div>

                      {/* Event Editorial Text */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <h4 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                            {ev.title}
                          </h4>
                          <p className="mt-2.5 text-xs sm:text-sm text-[#D1EBDE] leading-relaxed">
                            {ev.desc}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-[#A7F3D0]">
                          <span>{ev.subtitle}</span>
                          <span className="text-[#D4AF6A]">
                            {isBn ? "বার্ষিক ঐতিহ্য" : "Annual Tradition"}
                          </span>
                        </div>
                      </div>
                    </article>
                  </RevealOnScroll>
                );
              })}
            </div>

            {/* Social Welfare & Multi-Sport Continuity Ribbon */}
            <RevealOnScroll delayMs={120}>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs sm:text-sm text-[#E2F4EA]">
                  <HeartHandshake
                    className="w-4 h-4 text-[#D4AF6A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {isBn
                      ? "নিয়মিত খেলাধুলা (ক্রিকেট, ফুটবল, ভলিবল, ব্যাডমিন্টন), রক্তদান কর্মসূচি ও সামাজিক সহায়তা কার্যক্রম চলমান।"
                      : "Supported year-round by Cricket, Football, Volleyball, Badminton, blood donation drives, and community welfare."}
                  </span>
                </div>

                <Link
                  href="#committee"
                  className="shrink-0 text-xs font-bold text-[#D4AF6A] hover:text-white transition-colors"
                >
                  {isBn ? "পরিচালনা পরিষদ দেখুন →" : "Executive Council →"}
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
