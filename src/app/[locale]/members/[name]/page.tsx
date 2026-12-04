import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getAllPersonSlugs } from "@/data/people";
import {
  buildPersonMetadata,
  resolvePersonWithRelated,
} from "@/lib/peopleResolver";
import { SAVARCHALA_FULL_BRAND_NAME_EN } from "@/lib/constants/site";
import PersonDetailsView from "@/components/profile/PersonDetailsView";
import MemberFullPageView from "@/components/members/MemberFullPageView";
import { fetchMemberById } from "@/lib/api/memberService";
import { isAdminVerified } from "@/lib/authRole";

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
  if (resolved) {
    return buildPersonMetadata(resolved.person, locale);
  }

  // Dynamic member metadata fallback
  try {
    const member = await fetchMemberById(name);
    if (member) {
      const isBn = locale === "bn";
      const title = `${member.fullName} | ${
        isBn ? "সাভারচালা শান্তি সংঘ" : SAVARCHALA_FULL_BRAND_NAME_EN
      }`;
      const desc =
        member.summary ||
        member.bio ||
        `${member.fullName} - ${member.profession || "Club Member"}`;
      return {
        title,
        description: desc.slice(0, 160),
      };
    }
  } catch {}

  return {};
}

export default async function MemberPersonPage({ params }: PageProps) {
  const { locale, name } = await params;
  if (!isLocale(locale)) notFound();

  const resolved = await resolvePersonWithRelated(name);
  if (resolved) {
    return (
      <PersonDetailsView
        person={resolved.person}
        relatedPeople={resolved.relatedPeople}
        locale={locale}
      />
    );
  }

  // Fallback for registered dynamic member ID or slug
  try {
    const member = await fetchMemberById(name);
    if (member && isAdminVerified(member.adminVerified)) {
      return (
        <main className="min-h-screen bg-chalk">
          <MemberFullPageView
            member={member}
            locale={locale}
            isBn={locale === "bn"}
          />
        </main>
      );
    }
  } catch {
    // not found
  }

  notFound();
}

