import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import {
  getMongoClient,
  getMongoDb,
  isMongoConfigured,
} from "@/lib/db/mongodb";

function getGoogleCredentials(): {
  clientId: string;
  clientSecret: string;
} | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function isAuthDatabaseConfigured(): boolean {
  return isMongoConfigured();
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(getGoogleCredentials());
}

function resolveBaseUrl(): string {
  const configured =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/^https?:\/\//, "")}`;

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/^https?:\/\//, "")}`;
  }

  return "http://localhost:3000";
}

function resolveTrustedOrigins(baseURL: string): string[] {
  const origins = new Set<string>([
    baseURL,
    "http://localhost:3000",
    "https://goodtogether-uppercodes.vercel.app",
  ]);

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    origins.add(`https://${vercelUrl.replace(/^https?:\/\//, "")}`);
  }

  return Array.from(origins);
}

function resolveApiAudience(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  return (configured || "https://goodtogether-server.vercel.app").replace(
    /\/+$/,
    "",
  );
}

function createAuthInstance() {
  const client = getMongoClient();
  const db = getMongoDb();
  const google = getGoogleCredentials();
  const useTransactions = process.env.MONGODB_TRANSACTIONS === "true";
  const baseURL = resolveBaseUrl();
  const jwtAudience = Array.from(new Set([baseURL, resolveApiAudience()]));

  return betterAuth({
    appName: "GoodTogether",
    baseURL,
    trustedOrigins: resolveTrustedOrigins(baseURL),
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, {
      client,
      transaction: useTransactions,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    ...(google
      ? {
          socialProviders: {
            google: {
              clientId: google.clientId,
              clientSecret: google.clientSecret,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        location: {
          type: "string",
          required: false,
          input: true,
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        bio: {
          type: "string",
          required: false,
          input: true,
        },
        preferredCauses: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: true,
        },
      },
    },
    plugins: [
      jwt({
        jwks: {
          // RS256 works cleanly with both jose and jsonwebtoken/jwks-rsa on Express.
          keyPairConfig: {
            alg: "RS256",
          },
        },
        jwt: {
          issuer: baseURL,
          audience: jwtAudience,
          expirationTime: "15m",
          definePayload: ({ user, session }) => ({
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image ?? null,
            sessionId: session.id,
          }),
        },
      }),
      // Must remain the last plugin so Better Auth sets Next.js response cookies properly.
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuthInstance>;

declare global {
  var __goodtogetherAuth: Auth | undefined;
}

export function getAuth(): Auth {
  if (!globalThis.__goodtogetherAuth) {
    globalThis.__goodtogetherAuth = createAuthInstance();
  }
  return globalThis.__goodtogetherAuth;
}
