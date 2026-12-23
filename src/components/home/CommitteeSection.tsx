import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { committeeMembers } from "@/data/committee";
import PeopleSection from "./PeopleSection";

export default function CommitteeSection({ locale, copy }: { locale: Locale; copy: Dictionary["sections"] }) {
  const people = committeeMembers.map((person) => ({
    id: person.id,
    image: person.image,
    name: locale === "bn" ? person.nameBn : person.nameEn,
    role: locale === "bn" ? person.roleBn : person.roleEn,
  }));
  return <PeopleSection id="committee" locale={locale} people={people} copy={copy.committee}
    details={copy.details} less={copy.less} />;
}
