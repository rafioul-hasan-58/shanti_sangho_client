import { isLocale, type Locale } from "@/i18n/config";

export const LOCALE_COOKIE_NAME = "shanti_preferred_locale";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Normalize backend/raw language strings ("BN", "en", etc.) into a supported `Locale`.
 */
export function normalizePreferredLanguage(value: unknown): Locale | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  return isLocale(normalized) ? normalized : undefined;
}

/**
 * Persist the user's preferred locale in a lightweight cookie so Edge Middleware
 * can redirect "/" with zero network/DB latency.
 */
export function setPreferredLocaleCookie(locale: Locale): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted environments
  }
}

/**
 * Replace the leading locale segment in a pathname (e.g. "/bn/dashboard" -> "/en/dashboard").
 */
export function swapLocaleInPath(
  pathname: string,
  search: string,
  targetLocale: Locale
): string {
  const rest = pathname.split("/").slice(2).join("/");
  const cleanSearch = search ? (search.startsWith("?") ? search : `?${search}`) : "";
  return `/${targetLocale}${rest ? `/${rest}` : ""}${cleanSearch}`;
}
