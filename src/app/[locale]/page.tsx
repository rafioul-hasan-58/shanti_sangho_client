import { notFound } from "next/navigation";
import { Barlow_Condensed } from "next/font/google";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import HeroCarousel from "@/components/home/HeroCarousel";
import SportsSection from "@/components/home/SportsSection";
import AboutSection from "@/components/home/AboutSection";
import PioneersSection from "@/components/home/PioneersSection";
import EventsSection from "@/components/home/EventsSection";
import CommitteeSection from "@/components/home/CommitteeSection";
import AdminSection from "@/components/home/AdminSection";
import FaqSection from "@/components/home/FaqSection";
import LandingMotion from "@/components/home/LandingMotion";
import "@/components/home/landing.css";
import "@/components/home/activities.css";
import "@/components/home/people.css";
import "@/components/home/frame.css";

const display = Barlow_Condensed({
  weight: "700",
  subsets: ["latin"],
  variable: "--club-display",
  display: "swap",
});

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { hero, brand, sections } = await getDictionary(locale);

  return (
    <main className={`club-home ${display.variable}`}>
      <LandingMotion />
      <HeroCarousel dict={hero} brand={brand} locale={locale} />
      <SportsSection copy={sections} />
      <AboutSection copy={sections.about} brand={brand} />
      <PioneersSection locale={locale} copy={sections} brand={brand} />
      <EventsSection copy={sections.events} />
      <CommitteeSection locale={locale} copy={sections} />
      <AdminSection locale={locale} copy={sections} />
      <FaqSection locale={locale} copy={sections.faq} />
    </main>
  );
}
