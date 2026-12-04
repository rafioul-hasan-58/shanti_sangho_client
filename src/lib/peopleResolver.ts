import { cache } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import type { Executive } from "@/types";
import { allPeople, getPersonBySlug, type PersonDetail } from "@/data/people";
import { fetchExecutives } from "@/lib/api/executiveService";
import { SAVARCHALA_FULL_BRAND_NAME_EN } from "@/lib/constants/site";

function normalizeSlugKey(value: string): string {
  return value.toLowerCase().trim().replace(/[-_]/g, "");
}

function isPioneerExecutive(exec: Executive, fallback?: PersonDetail): boolean {
  if (exec.type === "ADVISORY") return true;
  const cat = String(exec.category ?? "").toLowerCase();
  if (cat === "pioneer" || cat === "advisory") return true;
  const roleLower = exec.roleEn.toLowerCase();
  if (roleLower.includes("founder president") || roleLower.includes("former president")) {
    return true;
  }
  return fallback?.type === "pioneer";
}

/** Maps a backend `Executive` record into a unified `PersonDetail` profile. */
export function executiveToPersonDetail(
  exec: Executive,
  fallback?: PersonDetail
): PersonDetail {
  const isPioneer = isPioneerExecutive(exec, fallback);
  const type: "pioneer" | "committee" = isPioneer ? "pioneer" : "committee";

  const roleEn = exec.roleEn?.trim() || fallback?.roleEn || "Member";
  const roleBn = exec.roleBn?.trim() || fallback?.roleBn || "সদস্য";

  const badgeEn =
    fallback && fallback.roleEn === roleEn
      ? fallback.badgeEn
      : isPioneer
      ? `${roleEn} • Pioneer of Peace`
      : `Executive Council • ${roleEn}`;

  const badgeBn =
    fallback && fallback.roleBn === roleBn
      ? fallback.badgeBn
      : isPioneer
      ? `${roleBn} • শান্তির অগ্রদূত`
      : `কার্যনির্বাহী পরিষদ • ${roleBn}`;

  return {
    id: exec.slug || exec.id,
    slug: exec.slug || exec.id,
    alternateSlugs: fallback?.alternateSlugs,
    memberId: fallback?.memberId || exec.id,
    nameEn: exec.nameEn?.trim() || fallback?.nameEn || "Leader",
    nameBn: exec.nameBn?.trim() || fallback?.nameBn || "নেতৃবৃন্দ",
    roleEn,
    roleBn,
    type,
    badgeEn,
    badgeBn,
    image: exec.image || fallback?.image || "/images/admin/avatar-placeholder.svg",
    bloodGroup: exec.bloodGroup || fallback?.bloodGroup || "UNKNOWN",
    joiningYear: exec.joiningYear || fallback?.joiningYear || "",
    villageEn: exec.villageEn?.trim() || fallback?.villageEn || "Shavarchala",
    villageBn: exec.villageBn?.trim() || fallback?.villageBn || "সাভারচালা",
    bioEn: exec.summaryEn?.trim() || fallback?.bioEn || "",
    bioBn: exec.summaryBn?.trim() || fallback?.bioBn || "",
    responsibilitiesEn:
      exec.keyContributionEn?.length > 0
        ? exec.keyContributionEn
        : fallback?.responsibilitiesEn ?? [],
    responsibilitiesBn:
      exec.keyContributionBn?.length > 0
        ? exec.keyContributionBn
        : fallback?.responsibilitiesBn ?? [],
    quoteEn: exec.mottoEn?.trim() || fallback?.quoteEn,
    quoteBn: exec.mottoBn?.trim() || fallback?.quoteBn,
    isKeyLeader: exec.isKeyLeader ?? fallback?.isKeyLeader,
  };
}

/**
 * Fetches `/api/v1/executives` once per request and merges admin-managed
 * updates cleanly with the static archive fallback.
 */
export const getResolvedLeaders = cache(async function getResolvedLeaders(): Promise<
  PersonDetail[]
> {
  let apiExecutives: Executive[] = [];

  try {
    apiExecutives = await fetchExecutives({ limit: 100 });
  } catch {
    apiExecutives = [];
  }

  const mergedByKey = new Map<string, PersonDetail>();
  for (const staticPerson of allPeople) {
    mergedByKey.set(normalizeSlugKey(staticPerson.slug), staticPerson);
  }

  for (const exec of apiExecutives) {
    const key = normalizeSlugKey(exec.slug || exec.id);
    const matchedFallback =
      mergedByKey.get(key) || getPersonBySlug(exec.slug || exec.id);
    const mapped = executiveToPersonDetail(exec, matchedFallback);
    const targetKey = matchedFallback
      ? normalizeSlugKey(matchedFallback.slug)
      : key;
    mergedByKey.set(targetKey, mapped);
  }

  return Array.from(mergedByKey.values());
});

/**
 * Resolves the requested pioneer/leader and related leaders using the cached
 * `/api/v1/executives` + archive list.
 */
export const resolvePersonWithRelated = cache(async function resolvePersonWithRelated(
  slug: string
): Promise<{ person: PersonDetail; relatedPeople: PersonDetail[] } | null> {
  const combinedPeople = await getResolvedLeaders();
  const normalizedTarget = normalizeSlugKey(slug);

  const person = combinedPeople.find((p) => {
    if (normalizeSlugKey(p.id) === normalizedTarget) return true;
    if (normalizeSlugKey(p.slug) === normalizedTarget) return true;
    if (p.alternateSlugs?.some((alt) => normalizeSlugKey(alt) === normalizedTarget)) {
      return true;
    }
    return false;
  });

  if (!person) return null;

  const sameType = combinedPeople.filter(
    (p) =>
      p.id !== person.id &&
      p.slug !== person.slug &&
      p.type === person.type
  );
  const otherType = combinedPeople.filter(
    (p) =>
      p.id !== person.id &&
      p.slug !== person.slug &&
      p.type !== person.type
  );

  const relatedPeople = [...sameType, ...otherType].slice(0, 6);

  return { person, relatedPeople };
});

/** Shared OpenGraph & SEO metadata generator for pioneer/executive profiles. */
export function buildPersonMetadata(person: PersonDetail, locale: Locale): Metadata {
  const isBn = locale === "bn";
  const personName = isBn ? person.nameBn : person.nameEn;
  const personRole = isBn ? person.roleBn : person.roleEn;
  const title = `${personName} (${personRole}) | ${
    isBn ? "সাভারচালা শান্তি সংঘ" : SAVARCHALA_FULL_BRAND_NAME_EN
  }`;
  const rawDescription = isBn ? person.bioBn : person.bioEn;
  const cleanDescription = rawDescription.replace(/\*\*/g, "").slice(0, 160);

  return {
    title,
    description: cleanDescription,
    openGraph: {
      title,
      description: cleanDescription,
      images: [
        {
          url: person.image,
          width: 600,
          height: 600,
          alt: personName,
        },
      ],
    },
  };
}
