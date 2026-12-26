import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .check(z.email("Please enter a valid email address.")),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(6, "Password must be at least 6 characters long."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .min(2, "Full name must be at least 2 characters.")
    .max(60, "Full name must be 60 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .check(z.email("Please enter a valid email address.")),
  photoURL: z
    .string()
    .trim()
    .min(1, "Profile photo URL is required.")
    .check(z.url("Please enter a valid image URL."))
    .refine(
      (value) => /^https?:\/\//i.test(value),
      "Photo URL must start with http:// or https://.",
    ),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(6, "Password must be at least 6 characters long.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export interface PasswordRuleChecks {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
}

export function getPasswordChecks(password: string): PasswordRuleChecks {
  return {
    hasMinLength: password.length >= 6,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
  };
}

export function getSafeCallbackUrl(rawCallback: string | null): string {
  if (!rawCallback) return "/";
  const trimmed = rawCallback.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (
    trimmed === "/login" ||
    trimmed.startsWith("/login?") ||
    trimmed === "/register" ||
    trimmed.startsWith("/register?")
  ) {
    return "/";
  }
  return trimmed;
}

export function buildAuthRouteWithCallback(
  route: "/login" | "/register",
  callbackUrl: string,
): string {
  if (!callbackUrl || callbackUrl === "/") return route;
  return `${route}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
}

export function deriveDisplayNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "Volunteer";
  const cleaned = localPart
    .replace(/[._-]+/g, " ")
    .replace(/\d+/g, " ")
    .trim();

  if (!cleaned) return "Community Member";

  return cleaned
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
