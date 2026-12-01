"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MoreVertical,
  Edit3,
  Ban,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Check,
} from "lucide-react";
import UserAvatar from "@/components/layout/UserAvatar";
import RoleBadge from "@/components/layout/RoleBadge";
import VerifiedTick from "@/components/common/VerifiedTick";
import { useAuth } from "@/context/AuthContext";
import { isAdminVerified } from "@/lib/authRole";
import {
  fetchMemberById,
  toggleBlockMemberById,
  updateMemberById,
} from "@/lib/api/memberService";
import { formatBloodGroupDisplay } from "@/lib/bloodGroup";
import { formatDateOfBirth } from "@/lib/format";
import type { ManagedUser } from "@/lib/types/dashboard";
import {
  DeleteActionIcon,
  EditActionIcon,
  SuspendActionIcon,
} from "./UserActionIcons";
import UserEditModal from "./UserEditModal";
import UserDeleteConfirmModal from "./UserDeleteConfirmModal";
import {
  MEMBERSHIP_BADGE_MAP,
  STATUS_BADGE_MAP,
  formatIsoDate,
} from "./userManagementConfig";

interface UserDetailsPageViewProps {
  userId: string;
  locale: string;
  backTab?: "admin_users_all" | "admin_users_pending";
}

/**
 * Dynamic full-page member details view loaded via `GET /api/v1/members/details/:id`.
 */
export default function UserDetailsPageView({
  userId,
  locale,
  backTab = "admin_users_all",
}: UserDetailsPageViewProps) {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const isBn = locale === "bn";
  const backHref = `/${locale}/dashboard?tab=${backTab}`;

  const [freshUser, setFreshUser] = useState<ManagedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchMemberById(userId)
      .then((loaded) => {
        if (!cancelled) setFreshUser(loaded);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : isBn
                ? "সদস্যের তথ্য লোড করা যায়নি।"
                : "Failed to load member details."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, isBn]);

  const isSelf = Boolean(authUser?.id && freshUser?.id === authUser.id);
  const isBlocked = freshUser?.status === "SUSPENDED";

  const handleToggleSuspend = async () => {
    if (!freshUser || isSelf || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await toggleBlockMemberById(freshUser.id);
      setFreshUser(res.user);
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : isBn
              ? "স্ট্যাটাস পরিবর্তন করা যায়নি।"
              : "Failed to update member status.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = async () => {
    if (!freshUser || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await updateMemberById(freshUser.id, {
        adminVerified: true,
        status: "ACTIVE",
      });
      setFreshUser(res.user);
      setFeedback({
        type: "success",
        text: isBn
          ? `${res.user.fullName} অনুমোদিত ও সক্রিয় করা হয়েছে`
          : `${res.user.fullName} approved & activated`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : isBn
              ? "অনুমোদন করা যায়নি।"
              : "Failed to approve member.",
      });
    } finally {
      setBusy(false);
    }
  };

  const formattedBlood = freshUser
    ? formatBloodGroupDisplay(freshUser.bloodGroup)
    : "UNKNOWN";
  const bloodLabel =
    !formattedBlood || formattedBlood.trim().toUpperCase() === "UNKNOWN"
      ? "N/A"
      : formattedBlood;

  const isGoogleLogin = Boolean(
    freshUser?.authProvider?.toUpperCase().includes("GOOGLE") || freshUser?.googleId
  );

  const statusMeta = freshUser
    ? STATUS_BADGE_MAP[freshUser.status] ?? STATUS_BADGE_MAP.ACTIVE
    : STATUS_BADGE_MAP.ACTIVE;
  const membershipMeta = freshUser?.membershipType
    ? MEMBERSHIP_BADGE_MAP[freshUser.membershipType]
    : null;

  const infoRows: Array<{ label: string; value: string }> = freshUser
    ? [
      { label: isBn ? "ইমেইল" : "Email", value: freshUser.email || "—" },
      { label: isBn ? "ফোন" : "Phone", value: freshUser.phoneNumber || "—" },
      { label: isBn ? "হোয়াটসঅ্যাপ" : "WhatsApp", value: freshUser.whatsappNumber || "—" },
      { label: isBn ? "পিতার নাম" : "Father's Name", value: freshUser.fatherName || "—" },
      { label: isBn ? "মাতার নাম" : "Mother's Name", value: freshUser.motherName || "—" },
      { label: isBn ? "জন্ম তারিখ" : "Date of Birth", value: formatDateOfBirth(freshUser.dateOfBirth, isBn) },
      {
        label: isBn ? "পছন্দের ভাষা" : "Preferred Language",
        value:
          freshUser.preferredLanguage === "en"
            ? isBn ? "ইংরেজি (English)" : "English"
            : isBn ? "বাংলা (Bengali)" : "Bengali (বাংলা)",
      },
      { label: isBn ? "রক্তের গ্রুপ" : "Blood Group", value: bloodLabel },
      { label: isBn ? "পেশা" : "Profession", value: freshUser.profession || "—" },
      { label: isBn ? "গ্রাম" : "Village", value: freshUser.village || "—" },
      { label: isBn ? "বর্তমান ঠিকানা" : "Current Location", value: freshUser.currentLocation || "—" },
      { label: isBn ? "অথ প্রোভাইডার" : "Auth Provider", value: freshUser.authProvider || "—" },
      { label: isBn ? "যোগদানের তারিখ" : "Created At", value: formatIsoDate(freshUser.createdAt) },
      { label: isBn ? "সর্বশেষ আপডেট" : "Updated At", value: formatIsoDate(freshUser.updatedAt) },
    ]
    : [];

  return (
    <div className="min-h-screen bg-[#f7f4ea] pb-16 text-[var(--text)]">
      {/* Top Emerald Navigation & Breadcrumb Bar */}
      <div className="bg-[#006a4e] text-white border-b border-white/10 sticky top-0 z-30 shadow-xs">
        <div className="mx-auto max-w-5xl px-4 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-white/95 hover:text-white font-bold transition-colors group"
          >
            <svg
              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M14.71 6.71a.996.996 0 0 0-1.41 0L8.71 11.3a.996.996 0 0 0 0 1.41l4.59 4.59a.996.996 0 1 0 1.41-1.41L10.83 12l3.88-3.88c.38-.38.38-1.02 0-1.41z" />
            </svg>
            <span>{isBn ? "সদস্য তালিকায় ফিরুন" : "Back to Members"}</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-100 min-w-0">
            <Link href={`/${locale}/dashboard`} className="hover:text-white transition-colors">
              {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
            </Link>
            <span>/</span>
            <Link href={backHref} className="hover:text-white transition-colors">
              {isBn ? "সদস্য ম্যানেজমেন্ট" : "Members"}
            </Link>
            <span>/</span>
            <span className="text-white font-bold truncate max-w-[200px]">
              {freshUser?.fullName || userId}
            </span>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        {feedback && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-bold border ${feedback.type === "error"
                ? "bg-[#f42a41]/10 border-[#f42a41]/30 text-[var(--accent)]"
                : "bg-[#006a4e]/10 border-[#006a4e]/25 text-[#006a4e]"
              }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {loading && !freshUser ? (
          <div className="rounded-3xl bg-white border border-slate-100 p-6 sm:p-8 shadow-xs space-y-5 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-emerald-100/70" />
              <div className="space-y-2.5 flex-1">
                <div className="h-5 w-48 rounded-lg bg-slate-200" />
                <div className="h-3.5 w-64 rounded-lg bg-slate-100" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-16 rounded-2xl bg-emerald-50/50" />
              ))}
            </div>
          </div>
        ) : error && !freshUser ? (
          <div className="rounded-3xl bg-white border border-[#f42a41]/25 p-8 text-center space-y-4 shadow-xs">
            <p className="text-sm font-bold text-[#f42a41]">{error}</p>
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#006a4e] hover:bg-[#004d38] text-white text-xs font-extrabold transition-colors"
            >
              {isBn ? "সদস্য তালিকায় ফিরুন" : "Back to Members"}
            </Link>
          </div>
        ) : freshUser ? (
          <>
            {/* Profile Hero Card */}
            <section className="relative overflow-hidden rounded-3xl bg-white border border-emerald-100 shadow-sm">
              <div className="h-24 sm:h-28 bg-gradient-to-r from-[#004d38] via-[#006a4e] to-[#00a67e]" />

              {/* Mobile 3-Dot Action Button (Top-Right) */}
              <div className="absolute top-3 right-3 sm:hidden z-20" ref={mobileMenuRef}>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-label={isBn ? "সদস্য অ্যাকশন মেনু" : "Member actions menu"}
                  aria-expanded={mobileMenuOpen}
                  className="h-9 w-9 rounded-full bg-white/95 backdrop-blur-md text-slate-700 hover:text-[#006a4e] shadow-md border border-white/60 flex items-center justify-center transition-transform active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b705]"
                >
                  <MoreVertical className="w-5 h-5 stroke-[2.2]" />
                </button>

                {mobileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-slate-200/90 shadow-2xl p-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
                    {!isAdminVerified(freshUser.adminVerified) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          void handleApprove();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#006a4e] hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Check className="w-4 h-4 text-[#006a4e] stroke-[2.4]" />
                        <span>{isBn ? "অনুমোদন করুন" : "Approve Member"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setShowEditModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#006a4e] transition-colors cursor-pointer disabled:opacity-40"
                    >
                      <Edit3 className="w-4 h-4 text-[#006a4e] stroke-[2.2]" />
                      <span>{isBn ? "এডিট করুন" : "Edit Profile"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSelf || busy}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void handleToggleSuspend();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 ${isBlocked
                          ? "text-emerald-700 hover:bg-emerald-50"
                          : "text-amber-800 hover:bg-amber-50"
                        }`}
                    >
                      {isBlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 stroke-[2.2]" />
                      ) : (
                        <Ban className="w-4 h-4 text-amber-600 stroke-[2.2]" />
                      )}
                      <span>
                        {isBlocked
                          ? isBn ? "সক্রিয় করুন" : "Unsuspend"
                          : isBn ? "স্থগিত করুন" : "Suspend"}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSelf || busy}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setShowDeleteModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#f42a41] hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40 border-t border-slate-100 mt-1 pt-1.5"
                    >
                      <Trash2 className="w-4 h-4 text-[#f42a41] stroke-[2.2]" />
                      <span>{isBn ? "ডিলিট করুন" : "Delete Member"}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="px-5 sm:px-8 pb-6 sm:pb-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
                    <div className="relative self-start">
                      <UserAvatar
                        src={freshUser.profileImage || freshUser.picture}
                        name={freshUser.fullName}
                        className="h-20 w-20 sm:h-24 sm:w-24 ring-4 ring-white shadow-md bg-white"
                      />
                      {isBlocked && (
                        <span
                          title={isBn ? statusMeta.labelBn : statusMeta.labelEn}
                          className="absolute bottom-1 right-1 h-4 w-4 rounded-full ring-2 ring-white bg-rose-500"
                        />
                      )}
                    </div>

                    <div className="min-w-0 pt-1 sm:pb-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h1 className="text-xl sm:text-2xl font-black text-[var(--text)] truncate">
                          {freshUser.fullName}
                        </h1>
                        {isAdminVerified(freshUser.adminVerified) && (
                          <VerifiedTick isBn={isBn} className="w-5 h-5" />
                        )}
                        {isSelf && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {isBn ? "আপনি" : "You"}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-2 flex-wrap text-xs sm:text-sm text-slate-600 font-medium">
                        <span className="truncate">{freshUser.email || "—"}</span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#006a4e] border border-emerald-200/80">
                          {isGoogleLogin ? "Google" : "Email"}
                        </span>

                        {/* Appealing Email Verified Status Badge */}
                        {freshUser.emailVerified ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/90 text-[11px] font-bold shadow-2xs"
                            title={isBn ? "ইমেইল ভেরিফায়েড" : "Email Verified"}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 stroke-[2.3]" />
                            <span>{isBn ? "ভেরিফায়েড ইমেইল" : "Verified Email"}</span>
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/90 text-[11px] font-bold shadow-2xs"
                            title={isBn ? "ইমেইল এখনো ভেরিফাই করা হয়নি" : "Email is not verified"}
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0 stroke-[2.3]" />
                            <span>{isBn ? "ভেরিফিকেশন বাকি" : "Unverified"}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                        <RoleBadge role={freshUser.role} isBn={isBn} />
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${statusMeta.className}`}
                        >
                          {isBn ? statusMeta.labelBn : statusMeta.labelEn}
                        </span>
                        {membershipMeta && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${membershipMeta.className}`}
                          >
                            {isBn ? membershipMeta.labelBn : membershipMeta.labelEn}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Desktop Action Toolbar (hidden on mobile, shown on desktop) */}
                  <div className="hidden sm:flex flex-wrap items-center gap-2 pt-2 sm:pt-0">
                    {!isAdminVerified(freshUser.adminVerified) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleApprove()}
                        className="h-9 px-3.5 rounded-xl bg-[#006a4e] hover:bg-[#004d38] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 cursor-pointer shadow-2xs"
                      >
                        <Check className="w-4 h-4 text-white stroke-[2.4]" />
                        <span>{isBn ? "✓ অনুমোদন" : "✓ Approve"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setShowEditModal(true)}
                      className="h-9 px-3.5 rounded-xl bg-[#006a4e] hover:bg-[#004d38] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 cursor-pointer shadow-2xs"
                    >
                      <Edit3 className="w-4 h-4 stroke-[2.2]" />
                      <span>{isBn ? "এডিট" : "Edit"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSelf || busy}
                      onClick={() => void handleToggleSuspend()}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${isBlocked
                          ? "bg-emerald-50 hover:bg-emerald-100 text-[#006a4e] border border-emerald-200"
                          : "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                        }`}
                    >
                      {isBlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 stroke-[2.2]" />
                      ) : (
                        <Ban className="w-4 h-4 text-amber-600 stroke-[2.2]" />
                      )}
                      <span>
                        {isBlocked
                          ? isBn ? "সক্রিয় করুন" : "Unsuspend"
                          : isBn ? "স্থগিত করুন" : "Suspend"}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSelf || busy}
                      onClick={() => setShowDeleteModal(true)}
                      className="h-9 px-3.5 rounded-xl border border-[#f42a41]/30 bg-[#f42a41]/10 hover:bg-[#f42a41] hover:text-white text-[var(--accent)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 stroke-[2.2]" />
                      <span>{isBn ? "ডিলিট" : "Delete"}</span>
                    </button>
                  </div>
                </div>

                {/* Social Links (only if present) */}
                {freshUser.facebookProfile && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <a
                      href={freshUser.facebookProfile}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                    >
                      <span>Facebook</span>
                      <span className="text-[10px]">↗</span>
                    </a>
                  </div>
                )}
              </div>
            </section>

            {/* Detailed Member Information Grid */}
            <section className="rounded-3xl bg-white border border-emerald-100 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#006a4e]">
                {isBn ? "সদস্যের বিস্তারিত তথ্য" : "Member Information"}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="rounded-2xl bg-emerald-50/45 px-4 py-3 border border-emerald-200/60"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {row.label}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1 break-words">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>

              {(freshUser.summary || freshUser.bio) && (
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {freshUser.summary && (
                    <div className="rounded-2xl bg-slate-50/90 p-4 border border-slate-100 text-xs sm:text-sm text-slate-700">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {isBn ? "সংক্ষিপ্ত পরিচিতি" : "Summary"}
                      </p>
                      <p className="mt-1 leading-relaxed">{freshUser.summary}</p>
                    </div>
                  )}
                  {freshUser.bio && (
                    <div className="rounded-2xl bg-slate-50/90 p-4 border border-slate-100 text-xs sm:text-sm text-slate-700">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {isBn ? "বিস্তারিত বায়ো" : "Bio"}
                      </p>
                      <p className="mt-1 leading-relaxed">{freshUser.bio}</p>
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>

      <UserEditModal
        user={showEditModal ? freshUser : null}
        isBn={isBn}
        isSelf={isSelf}
        onClose={() => setShowEditModal(false)}
        onSaved={(updated, message) => {
          setFreshUser(updated);
          setShowEditModal(false);
          setFeedback({ type: "success", text: message });
        }}
      />

      <UserDeleteConfirmModal
        user={showDeleteModal ? freshUser : null}
        isBn={isBn}
        onClose={() => setShowDeleteModal(false)}
        onDeleted={() => {
          setShowDeleteModal(false);
          router.push(backHref);
        }}
      />
    </div>
  );
}

