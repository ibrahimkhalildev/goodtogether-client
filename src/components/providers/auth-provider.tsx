"use client";

import * as React from "react";
import { toast } from "@/components/ui/toast";
import { EVENT_TYPES, type EventType } from "@/config/events";
import { authClient } from "@/lib/auth-client";
import {
  clearPendingOAuthToast,
  consumePendingOAuthToast,
} from "@/lib/auth-toast";
import { clearAuthJwtCache, getAuthJwt } from "@/lib/auth-token";
import type { AuthUser } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isPending: boolean;
  getAccessToken: (forceRefresh?: boolean) => Promise<string | null>;
  refetchSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const VALID_EVENT_TYPES = new Set<string>(EVENT_TYPES);
const emptySubscribe = () => () => {};

function normalizePreferredCauses(raw: unknown): EventType[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is EventType =>
      typeof item === "string" && VALID_EVENT_TYPES.has(item),
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { data: session, isPending: isSessionPending, refetch } =
    authClient.useSession();

  const user = React.useMemo<AuthUser | null>(() => {
    const rawUser = session?.user;
    if (!hydrated || !rawUser) return null;

    const createdAt = rawUser.createdAt;
    const joinedSince =
      createdAt instanceof Date
        ? createdAt.toISOString()
        : typeof createdAt === "string"
          ? createdAt
          : undefined;

    return {
      id: rawUser.id,
      name: rawUser.name,
      email: rawUser.email,
      photoURL: rawUser.image ?? "",
      location: rawUser.location ?? undefined,
      phone: rawUser.phone ?? undefined,
      bio: rawUser.bio ?? undefined,
      preferredCauses: normalizePreferredCauses(rawUser.preferredCauses),
      joinedSince,
    };
  }, [hydrated, session]);

  const activeUserId = user?.id ?? null;
  const activeUserEmail = user?.email ?? null;

  // Ensure any cached JWT is cleared whenever the signed-in account changes or signs out.
  React.useEffect(() => {
    clearAuthJwtCache();
  }, [activeUserId]);

  // Show a one-time welcome toast after returning from Google OAuth redirect.
  React.useEffect(() => {
    if (!hydrated || isSessionPending || !user) return;
    const intent = consumePendingOAuthToast();
    if (!intent) return;

    toast.add({
      title: intent === "register" ? "Welcome to GoodTogether!" : "Welcome back!",
      description: `Signed in with Google as ${user.name || user.email}.`,
      type: "success",
    });
  }, [hydrated, isSessionPending, user]);

  const getAccessToken = React.useCallback(
    async (forceRefresh = false): Promise<string | null> => {
      if (!activeUserId) return null;
      return getAuthJwt({
        forceRefresh,
        expectedEmail: activeUserEmail,
      });
    },
    [activeUserId, activeUserEmail],
  );

  const refetchSession = React.useCallback(async () => {
    clearAuthJwtCache();
    await refetch();
  }, [refetch]);

  const logout = React.useCallback(async () => {
    clearAuthJwtCache();
    clearPendingOAuthToast();
    const { error } = await authClient.signOut();
    if (error) {
      toast.add({
        title: "Sign out failed",
        description:
          error.message || "Could not sign out right now. Please try again.",
        type: "error",
      });
      return;
    }

    toast.add({
      title: "Logged out",
      description: "You have been signed out of GoodTogether.",
      type: "info",
    });
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isPending: !hydrated || isSessionPending,
      getAccessToken,
      refetchSession,
      logout,
    }),
    [user, hydrated, isSessionPending, getAccessToken, refetchSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
