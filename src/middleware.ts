import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale, locales } from "@/i18n/config";
import { LOCALE_COOKIE_NAME } from "@/lib/localePreference";

// Sends "/" to the user's preferred locale cookie (or defaultLocale) so every URL has a language.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const cookieLocale = req.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const targetLocale =
    cookieLocale && isLocale(cookieLocale) ? cookieLocale : defaultLocale;

  req.nextUrl.pathname = `/${targetLocale}${pathname}`;
  return NextResponse.redirect(req.nextUrl);
}

export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
