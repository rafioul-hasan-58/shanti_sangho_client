import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { committeeMembers } from "@/data/committee";
import PeopleSection, { type PortraitFrame } from "./PeopleSection";

// Frame each source photo from the top center, keeping the eyes at a similar height.
const frames: Record<string, PortraitFrame> = {
  mahfuz: { scale: 1.1, translate: "0 3.5%" },
  rasel: { scale: 1.26, translate: "0 5%" },
  rakib: { scale: 1.22, translate: "0 3%" },
  ebi: { scale: 1.18, translate: "0 4%" },
  shahin: { scale: 1.22, translate: "0 0" },
  mustakim: { scale: 1.1, translate: "0 3%" },
  emon: { scale: 1.34, translate: "4% 5%" },
  sourav: { scale: 1.39, translate: "0 -5%" },
  smoron: { scale: 1.94, translate: "0 2%" },
  sojol: { scale: 2.22, translate: "0 -16%" },
  jihad: { scale: 1.29, translate: "0 3%" },
  hasib: { scale: 1.24, translate: "2% 8%" },
  labib: { scale: 2.15, translate: "0 -4%" },
  himel: { scale: 1.64, translate: "0 -23%" },
  sohan: { scale: 2, translate: "0 -3%" },
  emran: { scale: 1.14, translate: "-1% 7%" },
};

export default function CommitteeSection({ locale, copy }: { locale: Locale; copy: Dictionary["sections"] }) {
  const people = committeeMembers.map((person) => ({
    id: person.id,
    image: person.image,
    frame: frames[person.id],
    name: locale === "bn" ? person.nameBn : person.nameEn,
    role: locale === "bn" ? person.roleBn : person.roleEn,
  }));
  return <PeopleSection id="committee" locale={locale} people={people} copy={copy.committee}
    details={copy.details} less={copy.less} />;
}
