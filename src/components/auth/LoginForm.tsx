"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { useAuth } from "@/context/AuthContext";
import { getPostLoginRedirect } from "@/lib/authRole";
import {
  BRAND_NAME_EN,
  FULL_BRAND_NAME_UPPER_EN,
} from "@/lib/constants/site";
import GoogleAuthButton from "./GoogleAuthButton";

export default function LoginForm({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const router = useRouter();
  const { loginWithCredentials } = useAuth();
  const isBn = locale === "bn";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError(
        isBn
          ? "অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড প্রদান করুন।"
          : "Please enter your email and password."
      );
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await loginWithCredentials(email, password);
      const targetLocale = loggedInUser.preferredLanguage || locale;
      router.push(getPostLoginRedirect(loggedInUser.role, targetLocale));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : null;
      setError(
        msg || (isBn ? "লগইন ব্যর্থ হয়েছে।" : "Login failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Brand Header */}
      <div className="text-center mb-4 md:mb-5">
        <Link
          href={`/${locale}`}
          className="inline-flex flex-col items-center group focus:outline-none"
        >
          <div className="relative h-14 w-14 md:h-20 md:w-20 drop-shadow-md group-hover:scale-105 transition-transform">
            <Image
              src="/logo.png"
              alt={BRAND_NAME_EN}
              fill
              sizes="(min-width: 768px) 80px, 56px"
              className="object-contain"
              priority
            />
          </div>
          <span
            className={`mt-1.5 md:mt-2 text-xs font-bold text-brand-700 text-center leading-relaxed ${
              isBn ? "" : "uppercase tracking-widest"
            }`}
          >
            {isBn ? "সাভারচালা শান্তি সংঘ" : FULL_BRAND_NAME_UPPER_EN}
          </span>
        </Link>
        <h1 className="font-display text-xl md:text-2xl font-bold text-pitch mt-2 md:mt-3 leading-snug md:leading-relaxed">
          {dict.auth.loginTitle}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
          {dict.auth.loginSubtitle}
        </p>
      </div>

      {/* Card Form */}
      <div className="w-full rounded-2xl bg-white shadow-md border border-gray-100 p-5 sm:p-6">
        {/* Google Sign In Button (returns GIS eyJ... ID Token) */}
        <GoogleAuthButton
          locale={locale}
          label={dict.auth.continueWithGoogle}
          disabled={loading}
          onLoadingChange={(isLoading) => {
            if (isLoading) setError(null);
            setGoogleLoading(isLoading);
          }}
          onSuccess={(loggedInUser) => {
            const targetLocale = loggedInUser.preferredLanguage || locale;
            router.push(getPostLoginRedirect(loggedInUser.role, targetLocale));
          }}
          onError={(msg) => setError(msg)}
        />

        {/* Prominent Emerald Register Button */}
        <Link
          href={`/${locale}/register`}
          className="group w-full h-11 md:h-12 px-4 mb-3.5 md:mb-4 flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-pitch to-brand-700 hover:from-brand-950 hover:to-pitch text-white font-semibold text-sm leading-relaxed transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.99]"
        >
          <UserPlus className="w-4 h-4 shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:scale-105" />
          <span>{dict.auth.registerBtn}</span>
        </Link>

        {/* Divider */}
        <div className="flex items-center gap-3 my-3.5 md:my-4">
          <div className="flex-1 min-w-4 border-t border-gray-200" />
          <span
            className={`text-xs text-gray-500 font-medium leading-relaxed text-center ${
              isBn ? "" : "uppercase tracking-wider"
            }`}
          >
            {dict.auth.orEmail}
          </span>
          <div className="flex-1 min-w-4 border-t border-gray-200" />
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2 leading-relaxed">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 md:gap-4">
          {/* Email field */}
          <div>
            <label
              className={`block text-xs font-bold text-pitch mb-1.5 leading-relaxed ${
                isBn ? "" : "uppercase tracking-wider"
              }`}
            >
              {dict.auth.email}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-brand-700/70">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={dict.auth.emailPlaceholder}
                required
                className="w-full h-11 md:h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-chalk/40 text-pitch text-sm placeholder:text-gray-400 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500 transition-all outline-none"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                className={`block text-xs font-bold text-pitch leading-relaxed ${
                  isBn ? "" : "uppercase tracking-wider"
                }`}
              >
                {dict.auth.password}
              </label>
              <Link
                href={`/${locale}/forgot-password`}
                className="text-xs text-brand-700 hover:text-brand-950 font-semibold hover:underline leading-relaxed"
              >
                {dict.auth.forgotPassword}
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-brand-700/70">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={dict.auth.passwordPlaceholder}
                required
                className="w-full h-11 md:h-12 pl-11 pr-11 rounded-xl border border-gray-200 bg-chalk/40 text-pitch text-sm placeholder:text-gray-400 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500 transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3.5 flex items-center text-gray-500 hover:text-pitch cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center gap-2.5 mt-0.5 md:mt-1">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 shrink-0 rounded border-gray-300 text-brand-700 focus:ring-brand-500 accent-pitch cursor-pointer"
            />
            <label
              htmlFor="remember-me"
              className="text-sm text-gray-700 font-medium select-none cursor-pointer leading-relaxed"
            >
              {dict.auth.rememberMe}
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="h-11 md:h-12 w-full rounded-xl bg-pitch hover:bg-brand-950 text-white font-semibold text-sm leading-relaxed mt-1.5 md:mt-2 px-4 shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{isBn ? "প্রবেশ করা হচ্ছে..." : "Signing in..."}</span>
              </>
            ) : (
              <span>{dict.auth.signInBtn}</span>
            )}
          </button>
        </form>

        {/* Link to Register */}
        <div className="mt-3.5 md:mt-4 text-center text-sm leading-relaxed text-gray-600">
          <span>{dict.auth.noAccount} </span>
          <Link
            href={`/${locale}/register`}
            className="font-bold text-brand-700 hover:text-brand-950 hover:underline"
          >
            {dict.auth.registerLink}
          </Link>
        </div>
      </div>
    </div>
  );
}

