import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { digitalAdmins } from "@/data/admins";
import PeopleSection from "./PeopleSection";

export default function AdminSection({ locale, copy }: { locale: Locale; copy: Dictionary["sections"] }) {
  const people = digitalAdmins.map((person) => {
    const badge = locale === "bn" ? person.badgeBn : person.badgeEn;
    const role = locale === "bn" ? person.adminRoleBn : person.adminRoleEn;
    return {
      id: person.id,
      image: person.image,
      name: locale === "bn" ? person.nameBn : person.nameEn,
      role: badge?.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, "") || role,
    };
  });
  return (
    <PeopleSection id="media-admin" locale={locale} people={people} copy={copy.admins}
      details={copy.details} less={copy.less}>
      <a className="club-button" href="https://web.facebook.com/s.s.royals2007" target="_blank" rel="noopener noreferrer">
        {copy.officialPage} <ArrowUpRight size={18} aria-hidden />
      </a>
    </PeopleSection>
  );
}
