import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getResolvedLeaders } from "@/lib/peopleResolver";
import HeroCarousel from "@/components/home/HeroCarousel";
import AboutSection from "@/components/home/AboutSection";
import PioneersSection from "@/components/home/PioneersSection";
import HeritageEventsSection from "@/components/home/HeritageEventsSection";
import CommitteeSection from "@/components/home/CommitteeSection";
import AdminSection from "@/components/home/AdminSection";
import FaqSection from "@/components/home/FaqSection";

export const revalidate = 15;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, leaders] = await Promise.all([
    getDictionary(locale),
    getResolvedLeaders(),
  ]);


  return (
    <>
      <HeroCarousel dict={dict.hero} />
      {/* Sports Section */}
      <section id="sports" className="mx-auto max-w-6xl px-4 pt-16 scroll-mt-20">
        <div>
          <span className="inline-block bg-[#006a4e]/10 text-[#006a4e] text-xs font-extrabold uppercase px-3 py-1 rounded-sm tracking-widest border border-[#006a4e]/20">
            {locale === "bn" ? "আমাদের খেলাধুলা" : "OUR SPORTS & ACTIVITIES"}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-pitch mt-2">
            {dict.sections.sportsTitle}
          </h2>
        </div>
        <div className="mt-6 sm:mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {dict.sections.sports.map((s, idx) => {
            const icons = ["🏏", "⚽", "🏐", "🏸"];
            return (
              <div
                key={s.name}
                className="group rounded-2xl border border-brand-200/80 bg-white p-3.5 sm:p-5 md:p-6 shadow-sm hover:shadow-md hover:border-[#006a4e]/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-xl sm:text-2xl mb-2.5 sm:mb-4 group-hover:scale-110 transition-transform">
                    {icons[idx] || "🏆"}
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-pitch leading-snug">{s.name}</h3>
                  <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-brand-700 leading-relaxed font-sans">{s.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Foundation Section */}
      <AboutSection locale={locale} leaders={leaders} />

      {/* Pioneer of Peace (Former Presidents) Section */}
      <PioneersSection locale={locale} />

      {/* 19+ Years of Heritage & Events Section */}
      <HeritageEventsSection locale={locale} leaders={leaders} />

      {/* Committee Section */}
      <CommitteeSection locale={locale} />

      {/* Facebook & Website Admin Panel */}
      <AdminSection locale={locale} />

      {/* Frequently Asked Questions (FAQ) Section */}
      <FaqSection locale={locale} />
    </>
  );
}
