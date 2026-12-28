import { z } from "zod";
import { EVENT_TYPES } from "@/config/events";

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

export function isValidProfilePhotoUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/^\/images\/[^\s]+$/i.test(trimmed)) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .min(2, "Full name must be at least 2 characters.")
    .max(60, "Full name must be 60 characters or fewer."),
  photoURL: z
    .string()
    .trim()
    .refine(
      (value) => isValidProfilePhotoUrl(value),
      "Enter a valid http(s) image URL, a /images/... path, or leave blank.",
    ),
  location: z
    .string()
    .trim()
    .max(80, "Location must be 80 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(24, "Phone number must be 24 characters or fewer.")
    .refine(
      (value) => !value || /^[+\d\s()-]{7,24}$/.test(value),
      "Please enter a valid phone number (digits, +, spaces, or dashes).",
    ),
  bio: z.string().trim().max(320, "Bio must be 320 characters or fewer."),
  preferredCauses: z.array(z.enum(EVENT_TYPES)),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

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
