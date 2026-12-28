"use client";

import * as React from "react";
import { toast } from "@/components/ui/toast";
import type { AuthUser } from "@/types/auth";

const SESSION_STORAGE_KEY = "goodtogether_auth_session";
const AUTH_CHANGE_EVENT = "goodtogether-auth-change";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isPending: boolean;
  setSessionUser: (user: AuthUser | null) => void;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export const DEMO_COMMUNITY_USER: AuthUser = {
  id: "demo-user-01",
  name: "Ibrahim Khalil",
  email: "ibrahim@goodtogether.org",
  photoURL:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
  location: "Dhanmondi, Dhaka",
  phone: "+880 1711-000000",
  bio: "Community organizer passionate about winter relief drives, urban tree plantations, and neighborhood cleanliness across Dhaka.",
  preferredCauses: ["Donation", "Plantation", "Cleanup"],
  joinedSince: "2025-11-12T00:00:00.000Z",
};

let cachedRaw: string | null | undefined = undefined;
let cachedUser: AuthUser | null = null;

function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    if (!raw) {
      cachedUser = null;
      return null;
    }
    const parsed = JSON.parse(raw) as AuthUser;
    cachedUser = parsed?.email && parsed?.name ? parsed : null;
    return cachedUser;
  } catch {
    cachedRaw = null;
    cachedUser = null;
    return null;
  }
}

function subscribeToSession(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === SESSION_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

const emptySubscribe = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const user = React.useSyncExternalStore(
    subscribeToSession,
    readStoredUser,
    () => null,
  );

  const setSessionUser = React.useCallback((nextUser: AuthUser | null) => {
    try {
      if (nextUser) {
        const serialized = JSON.stringify(nextUser);
        window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
        cachedRaw = serialized;
        cachedUser = nextUser;
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        cachedRaw = null;
        cachedUser = null;
      }
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, []);

  const logout = React.useCallback(() => {
    setSessionUser(null);
    toast.add({
      title: "Logged out",
      description: "You have been signed out of GoodTogether.",
      type: "info",
    });
  }, [setSessionUser]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isPending: !hydrated,
      setSessionUser,
      logout,
    }),
    [user, hydrated, setSessionUser, logout],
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
