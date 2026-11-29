"use client";

import { formatBloodGroupDisplay } from "@/lib/bloodGroup";
import type { ManagedUser } from "@/lib/types/dashboard";

export const MEMBER_CARD_PALETTES = [
  {
    card: "bg-gradient-to-br from-emerald-50/95 via-white to-[#eafaf2] border-emerald-200/90",
    bar: "from-[#006a4e] via-[#00a67e] to-emerald-400",
    ring: "ring-emerald-300/80",
    metaBox: "bg-emerald-100/45 border-emerald-200/70",
    softBox: "bg-emerald-50/75 border-emerald-200/70",
  },
] as const;

export function getMemberBloodLabel(bloodGroup?: string | null): string {
  const formatted = formatBloodGroupDisplay(bloodGroup);
  if (!formatted || formatted.trim().toUpperCase() === "UNKNOWN") {
    return "N/A";
  }
  return formatted;
}

export function isMemberGoogleLogin(user: ManagedUser): boolean {
  return Boolean(
    user.authProvider?.toUpperCase().includes("GOOGLE") || user.googleId
  );
}

export function formatMemberJoinDate(
  user: ManagedUser,
  isBn: boolean
): string {
  const raw = user.joinedAt || user.createdAt;
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString(isBn ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Compact player icon badge shown when `membershipType === "PLAYER_QUOTA"`. */
export function PlayerQuotaBadgeIcon({
  isBn,
  withLabel = false,
}: {
  isBn: boolean;
  withLabel?: boolean;
}) {
  const label = isBn ? "খেলোয়াড় কোটা" : "Player Quota";

  if (withLabel) {
    return (
      <span
        title={label}
        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#006a4e] to-[#004d38] text-[#f2b705] border border-[#f2b705]/60 text-[10px] font-extrabold shadow-2xs shrink-0"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3 h-3 shrink-0"
          aria-hidden="true"
        >
          <circle cx="13" cy="5" r="2" />
          <path d="M10 21l2-6-3-3 3-4 4 2 3-2" />
          <path d="M6 17l3-2" />
        </svg>
        <span className="text-white">{label}</span>
      </span>
    );
  }

  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-[#006a4e] to-[#004d38] text-[#f2b705] border border-[#f2b705]/60 shadow-2xs shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5"
        aria-hidden="true"
      >
        <circle cx="13" cy="5" r="2" />
        <path d="M10 21l2-6-3-3 3-4 4 2 3-2" />
        <path d="M6 17l3-2" />
      </svg>
    </span>
  );
}

/** Auth provider badge showing Google icon for Google sign-ins or Gmail icon for email/password sign-ins. */
export function MemberAuthProviderIcon({
  isGoogle,
  isBn,
}: {
  isGoogle: boolean;
  isBn: boolean;
}) {
  const label = isGoogle
    ? isBn
      ? "গুগল সংযুক্ত"
      : "Google Connected"
    : isBn
      ? "ইমেইল অ্যাকাউন্ট"
      : "Email Account";

  if (isGoogle) {
    return (
      <span
        title={label}
        aria-label={label}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-200/90 shadow-2xs shrink-0"
      >
        <svg viewBox="0 0 24 24" className="w-3 h-3" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.15C3.3 21.45 7.36 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.27C.46 8.2.01 10.04.01 12s.45 3.8 1.26 5.42l4.01-3.15z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.3 2.55 1.27 6.58l4.01 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white border border-slate-200/90 shadow-2xs shrink-0"
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
        <path fill="#4285F4" d="M3 8V18a1.5 1.5 0 0 0 1.5 1.5H7V11L3 8Z" />
        <path fill="#34A853" d="M17 11v8.5h2.5A1.5 1.5 0 0 0 21 18V8l-4 3Z" />
        <path fill="#EA4335" d="M7 7v4l5 3.75L17 11V7l-5 3.75L7 7Z" />
        <path fill="#C5221F" d="M3 6.65V8l4 3V7L5.13 5.6A1.35 1.35 0 0 0 3 6.65Z" />
        <path fill="#FBBC05" d="M21 6.65V8l-4 3V7l1.87-1.4A1.35 1.35 0 0 1 21 6.65Z" />
      </svg>
    </span>
  );
}

/** Pixel-perfect IoIosArrowForward icon matching react-icons/io */
export function IoIosArrowForward({
  className = "w-4 h-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M186.3 110.5c-6.2 6.2-6.2 16.4 0 22.6l122.9 122.9-122.9 122.9c-6.2 6.2-6.2 16.4 0 22.6 6.2 6.2 16.4 6.2 22.6 0l134.2-134.2c6.2-6.2 6.2-16.4 0-22.6L208.9 110.5c-6.2-6.2-16.4-6.2-22.6 0z" />
    </svg>
  );
}

/** Pixel-perfect IoIosArrowBack icon matching react-icons/io */
export function IoIosArrowBack({
  className = "w-4 h-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M325.7 110.5c6.2 6.2 6.2 16.4 0 22.6L202.8 256l122.9 122.9c6.2 6.2 6.2 16.4 0 22.6-6.2 6.2-16.4 6.2-22.6 0L168.9 267.3c-6.2-6.2-6.2-16.4 0-22.6l134.2-134.2c6.2-6.2 16.4-6.2 22.6 0z" />
    </svg>
  );
}


