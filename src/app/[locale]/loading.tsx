import SkatingMascot from "@/components/common/skater/SkatingMascot";
import en from "@/i18n/dictionaries/en.json";
import bn from "@/i18n/dictionaries/bn.json";

export default function Loading() {
  // Next.js loading boundaries have no params. Inherit lang from the locale layout.
  return (
    <div role="status" className="flex min-h-[70dvh] flex-col items-center justify-center gap-3 px-4">
      <div className="w-full max-w-xs sm:max-w-sm">
        <SkatingMascot />
      </div>
      <p className="font-bold text-brand-700">
        <span className="[&:lang(bn)]:hidden">{en.loading}</span>
        <span className="hidden [&:lang(bn)]:inline">{bn.loading}</span>
      </p>
    </div>
  );
}
