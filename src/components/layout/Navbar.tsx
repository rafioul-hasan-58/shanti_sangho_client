"use client";

import { useState } from "react";
import usePanelDismiss from "@/components/home/usePanelDismiss";
import SpinningLogo from "@/components/layout/SpinningLogo";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { useAuth } from "@/context/AuthContext";
import { BRAND_NAME_UPPER_EN } from "@/lib/constants/site";
import LanguageSwitcher from "./LanguageSwitcher";
import UserProfileDropdown from "./UserProfileDropdown";
import UserAvatar from "./UserAvatar";
import VerifiedTick from "@/components/common/VerifiedTick";
import { isAdminVerified } from "@/lib/authRole";

export default function Navbar({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const isBn = locale === "bn";
  const menuButton = usePanelDismiss(mobileMenuOpen, ".club-menu", setMobileMenuOpen);

  // Hide public navbar on dashboard and admin portal to show full-height dashboard layout
  const isDashboardRoute =
    pathname?.includes("/dashboard") || pathname?.includes("/admin");

  if (isDashboardRoute) {
    return null;
  }

  const navLinks = [
    {
      href: `/${locale}#about`,
      label: dict.nav.about || (isBn ? "আমাদের সম্পর্কে" : "About Us"),
      hasDropdown: false,
    },
    {
      href: `/${locale}#sports`,
      label: dict.nav.sports || (isBn ? "খেলাধুলা" : "Sports"),
      hasDropdown: false,
    },
    {
      href: `/${locale}#spl`,
      label: dict.nav.spl || (isBn ? "এসপিএল" : "SPL"),
      hasDropdown: false,
    },
    {
      href: `/${locale}#committee`,
      label: dict.nav.committee,
      hasDropdown: false,
    },
    {
      href: `/${locale}/members`,
      label: dict.nav.members || (isBn ? "সদস্যবৃন্দ" : "Members"),
      hasDropdown: false,
    },
  ];

  return (
    <header className="club-header sticky top-0 z-50">
      <div className="club-bar club-width flex items-center justify-between">
        {/* Brand / Logo */}
        <Link
          href={`/${locale}`}
          className="club-wordmark flex items-center gap-3 sm:gap-3.5 py-1 group outline-none focus:outline-none focus-visible:outline-none ring-0 select-none"
        >
          <SpinningLogo priority />
          <div className="flex flex-col justify-center leading-tight select-none">
            <span className="font-extrabold text-xs sm:text-sm md:text-[15px] tracking-wider text-white uppercase font-sans">
              {isBn ? "সাভারচালা" : "SHAVARCHALA"}
            </span>
            <span className="font-extrabold text-xs sm:text-sm md:text-[15px] tracking-wider text-white uppercase font-sans">
              {isBn ? "শান্তি সংঘ" : BRAND_NAME_UPPER_EN}
            </span>
          </div>
        </Link>

        {/* Center / Desktop Nav Items */}
        <nav className="club-nav hidden md:flex items-center gap-6 lg:gap-8 h-full">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-1 text-xs lg:text-sm font-bold uppercase tracking-wider text-white hover:text-white/80 transition-colors"
            >
              <span>{item.label}</span>
              {item.hasDropdown && (
                <svg
                  className="w-3 h-3 fill-current opacity-80"
                  viewBox="0 0 20 20"
                >
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              )}
            </Link>
          ))}
        </nav>

        {/* Right Action: Language Switcher + User Profile / Login Button */}
        <div className="flex items-center h-full">
          {/* Language Switcher */}
          <div className="club-language hidden sm:flex items-center mr-3">
            <LanguageSwitcher locale={locale} />
          </div>

          {isAuthenticated && user ? (
            <div className="self-stretch flex items-center pr-2 sm:pr-4">
              <UserProfileDropdown user={user} locale={locale} onLogout={logout} />
            </div>
          ) : (
            <Link
              href={`/${locale}/login`}
              className="club-login"
            >
              <UserRound size={17} aria-hidden />
              {dict.nav.login || (isBn ? "লগইন" : "LOGIN")}
            </Link>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="club-menu-button md:hidden flex items-center justify-center p-3 text-white hover:text-white/80 focus:outline-none"
            aria-label={dict.nav.menu}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="club-menu md:hidden border-t border-white/20 px-4 py-4 space-y-3 shadow-lg animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between text-sm font-bold uppercase tracking-wider text-white hover:text-white/80 py-2 border-b border-white/10"
              >
                <span>{item.label}</span>
                {item.hasDropdown && (
                  <svg className="w-3.5 h-3.5 fill-current opacity-80" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                )}
              </Link>
            ))}
          </nav>
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-white/80 font-semibold">{dict.nav.language}</span>
            <LanguageSwitcher locale={locale} />
          </div>

          {/* Mobile User Profile or Login/Register Actions */}
          {isAuthenticated && user ? (
            <div className="pt-2 border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/10 border border-white/15">
                <UserAvatar
                  src={user.profileImage || user.picture}
                  name={user.name}
                  className="w-10 h-10 border border-white/40 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{user.name}</p>
                    {isAdminVerified(user.adminVerified) && (
                      <VerifiedTick isBn={isBn} className="w-4 h-4" />
                    )}
                  </div>
                  <p className="text-xs text-white/70 truncate">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/${locale}/dashboard`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center py-2 px-3 bg-white text-brand-700 font-extrabold text-xs uppercase tracking-wider rounded text-center shadow-xs"
                >
                  {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center py-2 px-3 bg-red-600/90 hover:bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider rounded text-center transition-colors cursor-pointer"
                >
                  {isBn ? "লগআউট" : "Logout"}
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 grid grid-cols-2 gap-2 border-t border-white/10">
              <Link
                href={`/${locale}/login`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center py-2 px-3 bg-white text-brand-700 font-extrabold text-xs uppercase tracking-wider rounded text-center shadow-xs"
              >
                {dict.nav.login || (isBn ? "লগইন" : "Login")}
              </Link>
              <Link
                href={`/${locale}/register`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center py-2 px-3 bg-white/20 text-white font-extrabold text-xs uppercase tracking-wider rounded text-center border border-white/30 hover:bg-white/30"
              >
                {isBn ? "রেজিস্টার" : "Register"}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
