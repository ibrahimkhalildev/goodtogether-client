interface CachedJwtEntry {
  token: string;
  expiresAtMs: number;
  email: string;
}

interface DecodedJwtClaims {
  exp?: number;
  email?: string;
}

/** Refresh tokens 45s before actual expiration to prevent mid-flight 401s. */
const EXPIRY_SAFETY_BUFFER_MS = 45_000;
/** Fallback cache lifetime if a JWT ever omits an `exp` claim. */
const DEFAULT_FALLBACK_TTL_MS = 5 * 60_000;

let cachedJwt: CachedJwtEntry | null = null;
let inFlightTokenRequest: Promise<string | null> | null = null;

function decodeJwtClaims(token: string): DecodedJwtClaims | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = window.atob(padded);
    const parsed = JSON.parse(json) as DecodedJwtClaims;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function clearAuthJwtCache(): void {
  cachedJwt = null;
  inFlightTokenRequest = null;
}

export interface GetAuthJwtOptions {
  forceRefresh?: boolean;
  expectedEmail?: string | null;
}

/**
 * Returns a short-lived Better Auth JWT (stored strictly in memory) minted via
 * `GET /api/auth/token`. Reuses the cached token until 45s before expiry and
 * deduplicates concurrent calls.
 */
export async function getAuthJwt(
  options?: GetAuthJwtOptions,
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const expectedEmail = options?.expectedEmail?.trim().toLowerCase() ?? "";
  const now = Date.now();

  if (
    !options?.forceRefresh &&
    cachedJwt &&
    now < cachedJwt.expiresAtMs - EXPIRY_SAFETY_BUFFER_MS &&
    (!expectedEmail || cachedJwt.email === expectedEmail)
  ) {
    return cachedJwt.token;
  }

  if (options?.forceRefresh) {
    cachedJwt = null;
  }

  if (!inFlightTokenRequest) {
    inFlightTokenRequest = (async () => {
      try {
        const response = await fetch("/api/auth/token", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          cachedJwt = null;
          return null;
        }

        const payload = (await response.json().catch(() => null)) as {
          token?: string;
        } | null;
        const token = payload?.token?.trim() ?? "";

        if (!token) {
          cachedJwt = null;
          return null;
        }

        const claims = decodeJwtClaims(token);
        const expiresAtMs =
          typeof claims?.exp === "number" && Number.isFinite(claims.exp)
            ? claims.exp * 1000
            : Date.now() + DEFAULT_FALLBACK_TTL_MS;
        const email =
          typeof claims?.email === "string"
            ? claims.email.trim().toLowerCase()
            : "";

        cachedJwt = { token, expiresAtMs, email };
        return token;
      } catch {
        cachedJwt = null;
        return null;
      } finally {
        inFlightTokenRequest = null;
      }
    })();
  }

  return inFlightTokenRequest;
}

export interface AuthorizedFetchOptions {
  expectedEmail?: string | null;
}

/**
 * Performs a fetch request with `Authorization: Bearer <jwt>` attached.
 * Returns `null` if no authenticated Better Auth JWT can be obtained.
 * Automatically refreshes the JWT once if the backend responds with HTTP 401.
 */
export async function authorizedApiFetch(
  input: string,
  init: RequestInit = {},
  options?: AuthorizedFetchOptions,
): Promise<Response | null> {
  const token = await getAuthJwt({ expectedEmail: options?.expectedEmail });
  if (!token) {
    return null;
  }

  const execute = (bearerToken: string) => {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${bearerToken}`);
    return fetch(input, { ...init, headers });
  };

  const response = await execute(token);
  if (response.status !== 401) {
    return response;
  }

  // Token may have expired or signing key rotated — refresh once and retry.
  const refreshedToken = await getAuthJwt({
    forceRefresh: true,
    expectedEmail: options?.expectedEmail,
  });
  if (!refreshedToken || refreshedToken === token) {
    return response;
  }

  return execute(refreshedToken);
}
