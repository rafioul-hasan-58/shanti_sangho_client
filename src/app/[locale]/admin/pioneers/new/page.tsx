import { notFound } from "next/navigation";
import AdminMembersView from "@/components/admin/AdminMembersView";
import { isLocale } from "@/i18n/config";

export default async function PioneersNewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminMembersView locale={locale} mode="pioneers" initialOpenCreate />;
}

