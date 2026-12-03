"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { AuthUser } from "@/types";
import type { ManagedUser } from "@/lib/types/dashboard";
import type { Locale } from "@/i18n/config";
import {
  normalizePreferredLanguage,
  setPreferredLocaleCookie,
} from "@/lib/localePreference";
import { parseCoordinate } from "@/lib/location";
import { useRole } from "./RoleContext";
import {
  API_BASE_URL,
  apiRequest,
  clearStoredSession,
  fetchWithAuth,
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredUser,
  persistStoredSession,
  refreshAccessToken,
  subscribeAuthState,
} from "@/lib/api";
import {
  fetchMemberById,
  fetchMemberProfile,
  updateMemberProfile,
  type UpdateProfilePayload,
} from "@/lib/api/memberService";
import {
  decodeJwtPayload,
  extractTokensFromAuthPayload,
  isJwtExpiringSoon,
  normalizeRole,
  normalizeUserStatus,
  resolveAuthMeta,
  toViewRole,
} from "@/lib/authRole";

export const GOOGLE_CLIENT_ID =
  process.env.OAUTH_CLIENT_ID ||
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "";

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  loginWithCredentials: (email: string, password?: string) => Promise<AuthUser>;
  registerWithCredentials: (
    fullName: string,
    email: string,
    password: string,
    preferredLanguage?: Locale
  ) => Promise<AuthUser>;
  updateProfile: (profileData: Partial<AuthUser>) => Promise<AuthUser>;
  impersonateUser: (target: ManagedUser) => Promise<AuthUser>;
  refreshSession: () => Promise<string | null>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  loginWithGoogle: async () => {
    throw new Error("AuthContext not initialized");
  },
  loginWithCredentials: async () => {
    throw new Error("AuthContext not initialized");
  },
  registerWithCredentials: async () => {
    throw new Error("AuthContext not initialized");
  },
  updateProfile: async () => {
    throw new Error("AuthContext not initialized");
  },
  impersonateUser: async () => {
    throw new Error("AuthContext not initialized");
  },
  refreshSession: async () => null,
  logout: () => {},
  clearError: () => {},
});

/** Helper to decode JWT token payload */
export function decodeJwt(token: string) {
  return decodeJwtPayload(token);
}

/** Helper to ensure Google GSI script is loaded */
export function ensureGoogleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();
    if (window.google?.accounts?.id) return resolve();

    const existing = document.getElementById("google-gsi-client") as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.id) return resolve();
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", (e) => reject(e));
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function extractApiErrorMessage(
  apiJson: Record<string, unknown> | null | undefined,
  fallback: string
): string {
  const rawMessage = apiJson?.message;
  if (typeof rawMessage === "string" && rawMessage.trim()) return rawMessage;
  if (Array.isArray(rawMessage) && typeof rawMessage[0] === "string") {
    return rawMessage.join(", ");
  }

  const errList = apiJson?.errorMessages;
  if (Array.isArray(errList) && errList.length > 0) {
    const first = errList[0];
    if (typeof first === "string" && first.trim()) return first;
    if (
      first &&
      typeof first === "object" &&
      "message" in first &&
      typeof (first as { message?: unknown }).message === "string"
    ) {
      return (first as { message: string }).message;
    }
  }

  return fallback;
}

function buildAuthUser(params: {
  provider: "google" | "credentials";
  backendUser?: Record<string, unknown> | null;
  data?: Record<string, unknown> | null;
  token?: string;
  refreshToken?: string;
  accessToken?: string;
  fallbackId?: string;
  fallbackName?: string;
  fallbackEmail?: string;
  fallbackPicture?: string;
}): AuthUser {
  const {
    provider,
    backendUser,
    data,
    token,
    refreshToken,
    accessToken,
    fallbackId,
    fallbackName,
    fallbackEmail,
    fallbackPicture,
  } = params;
  const meta = resolveAuthMeta({ user: backendUser, data, token });

  const resolvedPicture =
    asString(backendUser?.profileImage) ||
    asString(backendUser?.picture) ||
    asString(backendUser?.avatar) ||
    asString(backendUser?.image) ||
    asString(data?.profileImage) ||
    asString(data?.picture) ||
    asString(data?.avatar) ||
    fallbackPicture;

  const resolvedFullName =
    asString(backendUser?.fullName) ||
    asString(data?.fullName) ||
    meta.name ||
    fallbackName ||
    "Club Member";

  return {
    id: meta.id || fallbackId || String(Date.now()),
    name: resolvedFullName,
    fullName: resolvedFullName,
    email: meta.email || fallbackEmail || "",
    picture: resolvedPicture,
    profileImage: resolvedPicture || null,
    accessToken,
    token,
    refreshToken,
    provider,
    authProvider: asString(backendUser?.authProvider) || asString(data?.authProvider) || provider,
    googleId: asString(backendUser?.googleId) || asString(data?.googleId),
    role: meta.role,
    status: meta.status,
    emailVerified:
      typeof backendUser?.emailVerified === "boolean"
        ? backendUser.emailVerified
        : typeof data?.emailVerified === "boolean"
          ? data.emailVerified
          : null,
    adminVerified: meta.adminVerified ?? null,
    fatherName: asString(backendUser?.fatherName) || asString(data?.fatherName),
    motherName: asString(backendUser?.motherName) || asString(data?.motherName),
    dateOfBirth: asString(backendUser?.dateOfBirth) || asString(data?.dateOfBirth),
    preferredLanguage:
      normalizePreferredLanguage(backendUser?.preferredLanguage) ||
      normalizePreferredLanguage(data?.preferredLanguage),
    phoneNumber: asString(backendUser?.phoneNumber) || asString(backendUser?.phone) || asString(data?.phoneNumber) || asString(data?.phone),
    phone: asString(backendUser?.phoneNumber) || asString(backendUser?.phone) || asString(data?.phoneNumber) || asString(data?.phone),
    bloodGroup: asString(backendUser?.bloodGroup) || asString(data?.bloodGroup),
    membershipType: (backendUser?.membershipType as any) || (data?.membershipType as any) || "PERMANENT",
    bio: asString(backendUser?.bio) || asString(data?.bio),
    summary: asString(backendUser?.summary) || asString(data?.summary),
    profession: asString(backendUser?.profession) || asString(data?.profession),
    village: asString(backendUser?.village) || asString(data?.village),
    currentLocation: asString(backendUser?.currentLocation) || asString(data?.currentLocation),
    latitude: parseCoordinate(backendUser?.latitude ?? data?.latitude),
    longitude: parseCoordinate(backendUser?.longitude ?? data?.longitude),
    whatsappNumber: asString(backendUser?.whatsappNumber) || asString(data?.whatsappNumber),
    facebookProfile: asString(backendUser?.facebookProfile) || asString(data?.facebookProfile),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { setRole } = useRole();

  const syncFreshProfile = useCallback(async (userId: string) => {
    if (!userId || typeof window === "undefined") return;
    try {
      const fresh = await fetchMemberById(userId);
      if (fresh) {
        setUser((prev) => {
          if (!prev || prev.id !== fresh.id) return prev;
          const resolvedPic =
            fresh.profileImage ||
            fresh.picture ||
            prev.profileImage ||
            prev.picture;

          const merged: AuthUser = {
            ...prev,
            name: fresh.fullName || prev.name,
            fullName: fresh.fullName || prev.fullName || prev.name,
            picture: resolvedPic || undefined,
            profileImage: resolvedPic || null,
            fatherName: fresh.fatherName ?? prev.fatherName,
            motherName: fresh.motherName ?? prev.motherName,
            dateOfBirth: fresh.dateOfBirth ?? prev.dateOfBirth,
            preferredLanguage: fresh.preferredLanguage ?? prev.preferredLanguage,
            phoneNumber: fresh.phoneNumber ?? prev.phoneNumber,
            phone: fresh.phoneNumber ?? prev.phone,
            bloodGroup: fresh.bloodGroup ?? prev.bloodGroup,
            membershipType: fresh.membershipType ?? prev.membershipType,
            bio: fresh.bio ?? prev.bio,
            summary: fresh.summary ?? prev.summary,
            profession: fresh.profession ?? prev.profession,
            village: fresh.village ?? prev.village,
            currentLocation: fresh.currentLocation ?? prev.currentLocation,
            latitude: fresh.latitude ?? prev.latitude,
            longitude: fresh.longitude ?? prev.longitude,
            whatsappNumber: fresh.whatsappNumber ?? prev.whatsappNumber,
            facebookProfile: fresh.facebookProfile ?? prev.facebookProfile,
            adminVerified: fresh.adminVerified ?? prev.adminVerified,
          };
          persistStoredSession(merged);
          return merged;
        });
        if (fresh.preferredLanguage) {
          setPreferredLocaleCookie(fresh.preferredLanguage);
        }
      }
    } catch {
      // Silently catch background sync if offline or unauthenticated
    }
  }, []);

  const persistSession = useCallback(
    (authUser: AuthUser, token?: string, refreshToken?: string) => {
      const resolvedAccess = token || authUser.token;
      const resolvedRefresh = refreshToken || authUser.refreshToken;
      const nextUser: AuthUser = {
        ...authUser,
        ...(resolvedAccess ? { token: resolvedAccess } : {}),
        ...(resolvedRefresh ? { refreshToken: resolvedRefresh } : {}),
      };
      setUser(nextUser);
      setRole(toViewRole(nextUser.role));
      persistStoredSession(nextUser, resolvedAccess, resolvedRefresh);
      if (nextUser.preferredLanguage) {
        setPreferredLocaleCookie(nextUser.preferredLanguage);
      }

      if (nextUser.id) {
        void syncFreshProfile(nextUser.id);
      }
    },
    [setRole, syncFreshProfile]
  );

  // Load saved user session on mount and subscribe to token refresh/expiration events
  useEffect(() => {
    try {
      const parsed = getStoredUser();
      if (parsed) {
        const storedToken = parsed.token || getStoredAccessToken();
        const storedRefresh = parsed.refreshToken || getStoredRefreshToken();
        const restored = resolveAuthMeta({
          user: parsed as unknown as Record<string, unknown>,
          token: storedToken,
          preferTokenClaims: true,
        });
        parsed.role = restored.role;
        if (restored.status) parsed.status = restored.status;
        if (parsed.adminVerified === undefined && restored.adminVerified !== undefined) {
          parsed.adminVerified = restored.adminVerified;
        }
        if (storedToken) parsed.token = storedToken;
        if (storedRefresh) parsed.refreshToken = storedRefresh;

        // Ensure picture and profileImage are normalized if one is present
        const resolvedPic = parsed.profileImage || parsed.picture;
        if (resolvedPic) {
          parsed.picture = resolvedPic;
          parsed.profileImage = resolvedPic;
        }

        setUser(parsed);
        setRole(toViewRole(parsed.role));

        if (parsed.id) {
          void syncFreshProfile(parsed.id);
        }

        if (storedRefresh && (!storedToken || isJwtExpiringSoon(storedToken))) {
          void refreshAccessToken();
        }
      }
    } catch (err) {
      console.error("Failed to restore auth session:", err);
    } finally {
      setLoading(false);
    }

    const unsubscribe = subscribeAuthState((syncedUser) => {
      setUser(syncedUser);
      setRole(syncedUser ? toViewRole(syncedUser.role) : "user");
    });

    // Preload GSI script in background for fast response
    ensureGoogleScript().catch(() => {});

    return unsubscribe;
  }, [setRole]);

  const clearError = useCallback(() => setError(null), []);

  /** Google ID token (credential JWT) sign-in flow */
  const loginWithGoogle = useCallback(
    async (credential: string): Promise<AuthUser> => {
      setError(null);

      if (!credential || !credential.trim()) {
        const msg = "Google ID token is required";
        setError(msg);
        throw new Error(msg);
      }

      try {
        const apiRes = await fetch(`${API_BASE_URL}/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: credential }),
        });

        const apiJson = await apiRes.json().catch(() => null);

        if (!apiRes.ok || !apiJson?.success) {
          throw new Error(
            extractApiErrorMessage(apiJson, "Google login failed")
          );
        }

        const backendData = (apiJson.data || apiJson) as Record<
          string,
          unknown
        >;
        const {
          accessToken: backendToken,
          refreshToken: backendRefreshToken,
        } = extractTokensFromAuthPayload(apiJson, backendData);
        const backendUser =
          backendData.user && typeof backendData.user === "object"
            ? (backendData.user as Record<string, unknown>)
            : {};

        // Decode Google ID token JWT only as fallback profile metadata after backend succeeds
        const googleClaims = decodeJwtPayload(credential);

        const authUser = buildAuthUser({
          provider: "google",
          backendUser,
          data: backendData,
          token: backendToken,
          refreshToken: backendRefreshToken,
          fallbackId: asString(googleClaims?.sub),
          fallbackName:
            asString(googleClaims?.name) ||
            asString(googleClaims?.email)?.split("@")[0] ||
            "Google Member",
          fallbackEmail: asString(googleClaims?.email) || "",
          fallbackPicture: asString(googleClaims?.picture),
        });

        persistSession(authUser, backendToken, backendRefreshToken);
        return authUser;
      } catch (fetchErr: unknown) {
        const msg =
          fetchErr instanceof Error ? fetchErr.message : "Google login failed";
        setError(msg);
        throw fetchErr instanceof Error ? fetchErr : new Error(msg);
      }
    },
    [persistSession]
  );

  /** Email & password login (communicates with backend API) */
  const loginWithCredentials = useCallback(
    async (email: string, password?: string): Promise<AuthUser> => {
      setError(null);

      if (password) {
        try {
          const apiRes = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });

          const apiJson = await apiRes.json().catch(() => null);

          if (apiRes.ok && apiJson?.success) {
            const data = (apiJson.data || apiJson) as Record<string, unknown>;
            const backendUser =
              data.user && typeof data.user === "object"
                ? (data.user as Record<string, unknown>)
                : undefined;
            const {
              accessToken: backendToken,
              refreshToken: backendRefreshToken,
            } = extractTokensFromAuthPayload(apiJson, data);

            const authUser = buildAuthUser({
              provider: "credentials",
              backendUser,
              data,
              token: backendToken,
              refreshToken: backendRefreshToken,
              fallbackName: email.split("@")[0],
              fallbackEmail: email,
            });

            persistSession(authUser, backendToken, backendRefreshToken);
            return authUser;
          } else {
            const msg = extractApiErrorMessage(
              apiJson,
              "Invalid email or password"
            );
            setError(msg);
            throw new Error(msg);
          }
        } catch (fetchErr: unknown) {
          if (fetchErr instanceof Error) {
            setError(fetchErr.message);
            throw fetchErr;
          }
        }
      }

      // Simulated local fallback
      const authUser = buildAuthUser({
        provider: "credentials",
        fallbackName: email.split("@")[0] || "Club Member",
        fallbackEmail: email,
      });

      persistSession(authUser);
      return authUser;
    },
    [persistSession]
  );

  /** Registration (communicates with backend API) */
  const registerWithCredentials = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      preferredLanguage?: Locale
    ): Promise<AuthUser> => {
      setError(null);

      try {
        const normalizedLang = normalizePreferredLanguage(preferredLanguage);
        const apiRes = await fetch(`${API_BASE_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            password,
            ...(normalizedLang ? { preferredLanguage: normalizedLang } : {}),
          }),
        });

        const apiJson = await apiRes.json().catch(() => null);

        if (apiRes.ok && apiJson?.success) {
          const data = (apiJson.data || apiJson) as Record<string, unknown>;
          const backendUser =
            data.user && typeof data.user === "object"
              ? (data.user as Record<string, unknown>)
              : undefined;
          const {
            accessToken: backendToken,
            refreshToken: backendRefreshToken,
          } = extractTokensFromAuthPayload(apiJson, data);

          const authUser = buildAuthUser({
            provider: "credentials",
            backendUser,
            data,
            token: backendToken,
            refreshToken: backendRefreshToken,
            fallbackName: fullName,
            fallbackEmail: email,
          });

          persistSession(authUser, backendToken, backendRefreshToken);
          return authUser;
        } else {
          const msg = extractApiErrorMessage(apiJson, "Registration failed");
          setError(msg);
          throw new Error(msg);
        }
      } catch (fetchErr: unknown) {
        if (fetchErr instanceof Error) {
          setError(fetchErr.message);
          throw fetchErr;
        }
        throw new Error("Registration failed");
      }
    },
    [persistSession]
  );

  /** Update member profile fields via PATCH /api/v1/members/update-profile */
  const updateProfile = useCallback(
    async (
      profileData: Partial<AuthUser> & {
        fullName?: string;
        profileImage?: string | null;
        phoneNumber?: string | null;
      }
    ): Promise<AuthUser> => {
      setError(null);

      // Merge with existing user
      const currentUser = user ?? getStoredUser();
      if (!currentUser) {
        throw new Error("No authenticated user session found");
      }

      // 1. Prepare strictly filtered payload
      const normalizedLang = normalizePreferredLanguage(profileData.preferredLanguage);
      const apiPayload: UpdateProfilePayload = {
        fullName: profileData.fullName ?? profileData.name,
        fatherName: profileData.fatherName,
        motherName: profileData.motherName,
        dateOfBirth: profileData.dateOfBirth,
        ...(normalizedLang ? { preferredLanguage: normalizedLang } : {}),
        profileImage: profileData.profileImage ?? profileData.picture,
        phoneNumber: profileData.phoneNumber ?? profileData.phone,
        whatsappNumber: profileData.whatsappNumber,
        bloodGroup: profileData.bloodGroup,
        membershipType: profileData.membershipType,
        bio: profileData.bio,
        summary: profileData.summary,
        profession: profileData.profession,
        village: profileData.village,
        currentLocation: profileData.currentLocation,
        latitude: profileData.latitude,
        longitude: profileData.longitude,
        facebookProfile: profileData.facebookProfile,
      };

      const updatedUser: AuthUser = {
        ...currentUser,
        ...profileData,
      };

      try {
        const { member: backendMember } = await updateMemberProfile(apiPayload);
        const backendUser = backendMember;
        if (backendUser && typeof backendUser === "object") {
          // Sync database values back to AuthUser
          if (backendUser.fullName && typeof backendUser.fullName === "string") {
            updatedUser.name = backendUser.fullName;
            updatedUser.fullName = backendUser.fullName;
          }
          if (backendUser.profileImage !== undefined) {
            updatedUser.picture = (backendUser.profileImage as string) || undefined;
            updatedUser.profileImage = (backendUser.profileImage as string) || null;
          }
          if (backendUser.phoneNumber !== undefined) {
            updatedUser.phoneNumber = (backendUser.phoneNumber as string) || null;
            updatedUser.phone = (backendUser.phoneNumber as string) || null;
          }
          if (backendUser.fatherName !== undefined) {
            updatedUser.fatherName = (backendUser.fatherName as string) || null;
          }
          if (backendUser.motherName !== undefined) {
            updatedUser.motherName = (backendUser.motherName as string) || null;
          }
          if (backendUser.dateOfBirth !== undefined) {
            updatedUser.dateOfBirth = (backendUser.dateOfBirth as string) || null;
          }
          if (backendUser.preferredLanguage !== undefined) {
            const lang = normalizePreferredLanguage(backendUser.preferredLanguage);
            if (lang) updatedUser.preferredLanguage = lang;
          }
          if (backendUser.bloodGroup) {
            updatedUser.bloodGroup = String(backendUser.bloodGroup);
          }
          if (backendUser.membershipType) {
            updatedUser.membershipType = backendUser.membershipType as any;
          }
          if (backendUser.bio !== undefined) {
            updatedUser.bio = (backendUser.bio as string) || null;
          }
          if (backendUser.summary !== undefined) {
            updatedUser.summary = (backendUser.summary as string) || null;
          }
          if (backendUser.profession !== undefined) {
            updatedUser.profession = (backendUser.profession as string) || null;
          }
          if (backendUser.village !== undefined) {
            updatedUser.village = (backendUser.village as string) || null;
          }
          if (backendUser.currentLocation !== undefined) {
            updatedUser.currentLocation = (backendUser.currentLocation as string) || null;
          }
          if (backendUser.latitude !== undefined) {
            updatedUser.latitude = parseCoordinate(backendUser.latitude);
          }
          if (backendUser.longitude !== undefined) {
            updatedUser.longitude = parseCoordinate(backendUser.longitude);
          }
          if (backendUser.whatsappNumber !== undefined) {
            updatedUser.whatsappNumber = (backendUser.whatsappNumber as string) || null;
          }
          if (backendUser.facebookProfile !== undefined) {
            updatedUser.facebookProfile = (backendUser.facebookProfile as string) || null;
          }
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Profile update failed on server:", err);
        setError(errMsg);
        throw err;
      }

      // Preserve any refreshed/rotated tokens updated in storage during fetchWithAuth
      const latestAccess = getStoredAccessToken();
      const latestRefresh = getStoredRefreshToken();
      if (latestAccess) {
        updatedUser.token = latestAccess;
      }
      if (latestRefresh) {
        updatedUser.refreshToken = latestRefresh;
      }

      updatedUser.role = normalizeRole(updatedUser.role);
      if (updatedUser.status) {
        updatedUser.status = normalizeUserStatus(updatedUser.status);
      }

      // 2. Persist confirmed session in local state & storage
      setUser(updatedUser);
      persistStoredSession(updatedUser);
      if (updatedUser.preferredLanguage) {
        setPreferredLocaleCookie(updatedUser.preferredLanguage);
      }

      return updatedUser;
    },
    [user]
  );

  /** Super Admin impersonation via POST /auth/impersonate */
  const impersonateUser = useCallback(
    async (target: ManagedUser): Promise<AuthUser> => {
      setError(null);

      const actingUser = user ?? getStoredUser();
      if (!actingUser || normalizeRole(actingUser.role) !== "SUPER_ADMIN") {
        const msg = "Only Super Admin can login as another member";
        setError(msg);
        throw new Error(msg);
      }

      const email = target.email?.trim();
      if (!email) {
        const msg = "Target member email is required";
        setError(msg);
        throw new Error(msg);
      }

      try {
        const apiRes = await apiRequest<Record<string, unknown>>(
          "/auth/impersonate",
          {
            method: "POST",
            body: JSON.stringify({ email }),
          }
        );

        const data = (
          apiRes.data && typeof apiRes.data === "object" ? apiRes.data : apiRes
        ) as Record<string, unknown>;

        const { accessToken, refreshToken } = extractTokensFromAuthPayload(
          apiRes as unknown as Record<string, unknown>,
          data
        );

        if (!accessToken) {
          throw new Error("Impersonation response did not include an access token");
        }

        const backendUser =
          data.user && typeof data.user === "object"
            ? (data.user as Record<string, unknown>)
            : null;

        const baseUser = buildAuthUser({
          provider:
            target.authProvider?.toUpperCase() === "GOOGLE"
              ? "google"
              : "credentials",
          backendUser,
          data,
          token: accessToken,
          refreshToken,
          fallbackId: target.id,
          fallbackName: target.fullName || target.name,
          fallbackEmail: email,
          fallbackPicture: target.profileImage || target.picture || undefined,
        });

        const mergedUser: AuthUser = {
          ...baseUser,
          fatherName: baseUser.fatherName ?? target.fatherName ?? null,
          motherName: baseUser.motherName ?? target.motherName ?? null,
          dateOfBirth: baseUser.dateOfBirth ?? target.dateOfBirth ?? null,
          preferredLanguage:
            baseUser.preferredLanguage ?? target.preferredLanguage ?? null,
          phoneNumber: baseUser.phoneNumber ?? target.phoneNumber ?? null,
          phone: baseUser.phone ?? target.phone ?? target.phoneNumber ?? null,
          bloodGroup: baseUser.bloodGroup ?? target.bloodGroup,
          membershipType: baseUser.membershipType ?? target.membershipType,
          bio: baseUser.bio ?? target.bio ?? null,
          summary: baseUser.summary ?? target.summary ?? null,
          profession: baseUser.profession ?? target.profession ?? null,
          village: baseUser.village ?? target.village ?? null,
          currentLocation:
            baseUser.currentLocation ?? target.currentLocation ?? null,
          latitude: baseUser.latitude ?? target.latitude ?? null,
          longitude: baseUser.longitude ?? target.longitude ?? null,
          whatsappNumber:
            baseUser.whatsappNumber ?? target.whatsappNumber ?? null,
          facebookProfile:
            baseUser.facebookProfile ?? target.facebookProfile ?? null,
          adminVerified: baseUser.adminVerified ?? target.adminVerified ?? null,
          emailVerified: baseUser.emailVerified ?? target.emailVerified ?? null,
          googleId: baseUser.googleId ?? target.googleId ?? undefined,
          token: accessToken,
          ...(refreshToken ? { refreshToken } : {}),
        };

        // Store the impersonated tokens first so fetchMemberProfile() uses the new session
        persistStoredSession(mergedUser, accessToken, refreshToken);

        const freshProfile = await fetchMemberProfile().catch(() => null);
        const resolvedPic =
          freshProfile?.profileImage ||
          mergedUser.profileImage ||
          mergedUser.picture;

        const finalUser: AuthUser = freshProfile
          ? {
              ...mergedUser,
              name: freshProfile.fullName || mergedUser.name,
              fullName: freshProfile.fullName || mergedUser.fullName,
              picture: resolvedPic || undefined,
              profileImage: resolvedPic || null,
              fatherName: freshProfile.fatherName ?? mergedUser.fatherName,
              motherName: freshProfile.motherName ?? mergedUser.motherName,
              dateOfBirth: freshProfile.dateOfBirth ?? mergedUser.dateOfBirth,
              preferredLanguage:
                freshProfile.preferredLanguage ?? mergedUser.preferredLanguage,
              phoneNumber: freshProfile.phoneNumber ?? mergedUser.phoneNumber,
              phone: freshProfile.phoneNumber ?? mergedUser.phone,
              bloodGroup: freshProfile.bloodGroup ?? mergedUser.bloodGroup,
              membershipType:
                freshProfile.membershipType ?? mergedUser.membershipType,
              bio: freshProfile.bio ?? mergedUser.bio,
              summary: freshProfile.summary ?? mergedUser.summary,
              profession: freshProfile.profession ?? mergedUser.profession,
              village: freshProfile.village ?? mergedUser.village,
              currentLocation:
                freshProfile.currentLocation ?? mergedUser.currentLocation,
              latitude: freshProfile.latitude ?? mergedUser.latitude,
              longitude: freshProfile.longitude ?? mergedUser.longitude,
              whatsappNumber:
                freshProfile.whatsappNumber ?? mergedUser.whatsappNumber,
              facebookProfile:
                freshProfile.facebookProfile ?? mergedUser.facebookProfile,
              adminVerified:
                freshProfile.adminVerified ?? mergedUser.adminVerified,
              token: accessToken,
              ...(refreshToken ? { refreshToken } : {}),
            }
          : mergedUser;

        setUser(finalUser);
        setRole(toViewRole(finalUser.role));
        persistStoredSession(finalUser, accessToken, refreshToken);
        if (finalUser.preferredLanguage) {
          setPreferredLocaleCookie(finalUser.preferredLanguage);
        }

        return finalUser;
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to login as this member";
        setError(msg);
        throw err instanceof Error ? err : new Error(msg);
      }
    },
    [user, setRole]
  );

  /** Sign out */
  const logout = useCallback(() => {
    setUser(null);
    setRole("user");
    clearStoredSession();
    try {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
    } catch {}
  }, [setRole]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        error,
        loginWithGoogle,
        loginWithCredentials,
        registerWithCredentials,
        updateProfile,
        impersonateUser,
        refreshSession: refreshAccessToken,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
