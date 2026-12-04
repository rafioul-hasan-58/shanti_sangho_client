import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getAllPersonSlugs } from "@/data/people";
import {
  buildPersonMetadata,
  resolvePersonWithRelated,
} from "@/lib/peopleResolver";
import PersonDetailsView from "@/components/profile/PersonDetailsView";

export const dynamicParams = true;
export const revalidate = 15;

interface PageProps {
  params: Promise<{ locale: string; name: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllPersonSlugs();
  const params: { locale: string; name: string }[] = [];
  for (const locale of locales) {
    for (const name of slugs) {
      params.push({ locale, name });
    }
  }
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, name } = await params;
  if (!isLocale(locale)) return {};
  const resolved = await resolvePersonWithRelated(name);
  if (!resolved) return {};

  return buildPersonMetadata(resolved.person, locale);
}

export default async function PersonPage({ params }: PageProps) {
  const { locale, name } = await params;
  if (!isLocale(locale)) notFound();

  const resolved = await resolvePersonWithRelated(name);
  if (!resolved) {
    notFound();
  }

  return (
    <PersonDetailsView
      person={resolved.person}
      relatedPeople={resolved.relatedPeople}
      locale={locale}
    />
  );
}

