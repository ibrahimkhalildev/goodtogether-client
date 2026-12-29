const PENDING_OAUTH_TOAST_KEY = "goodtogether_pending_oauth_toast";
const MAX_PENDING_AGE_MS = 10 * 60 * 1000;

export type OAuthToastIntent = "login" | "register";

interface PendingOAuthToastRecord {
  intent: OAuthToastIntent;
  createdAt: number;
}

export function markPendingOAuthToast(intent: OAuthToastIntent): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PendingOAuthToastRecord = {
      intent,
      createdAt: Date.now(),
    };
    window.sessionStorage.setItem(
      PENDING_OAUTH_TOAST_KEY,
      JSON.stringify(payload),
    );
  } catch {
    // Ignore storage restrictions in private browsing modes.
  }
}

export function clearPendingOAuthToast(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_OAUTH_TOAST_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

export function consumePendingOAuthToast(): OAuthToastIntent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_OAUTH_TOAST_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_OAUTH_TOAST_KEY);

    const parsed = JSON.parse(raw) as Partial<PendingOAuthToastRecord> | null;
    if (
      !parsed ||
      (parsed.intent !== "login" && parsed.intent !== "register") ||
      typeof parsed.createdAt !== "number"
    ) {
      return null;
    }

    if (Date.now() - parsed.createdAt > MAX_PENDING_AGE_MS) {
      return null;
    }

    return parsed.intent;
  } catch {
    clearPendingOAuthToast();
    return null;
  }
}
