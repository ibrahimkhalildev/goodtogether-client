"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Lock,
  LogOut,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";
import { RegisterFormSkeleton } from "@/components/auth/register-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  buildAuthRouteWithCallback,
  getPasswordChecks,
  getSafeCallbackUrl,
  registerSchema,
} from "@/lib/validators/auth";

interface FieldErrors {
  name?: string;
  email?: string;
  photoURL?: string;
  password?: string;
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "GT";
}

function isPreviewableHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isPending, refetchSession, logout } =
    useAuth();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [photoURL, setPhotoURL] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const loginHref = buildAuthRouteWithCallback("/login", callbackUrl);
  const isBusy = isSubmitting || isGoogleLoading;
  const passwordChecks = getPasswordChecks(password);
  const previewSrc = isPreviewableHttpUrl(photoURL)
    ? photoURL.trim()
    : undefined;

  if (isPending) {
    return <RegisterFormSkeleton />;
  }

  if (isAuthenticated && user) {
    return (
      <div className="flex h-full flex-col justify-center rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] sm:p-8 lg:p-10 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
          <Avatar className="size-16 ring-4 ring-primary/15">
            <AvatarImage src={user.photoURL} alt={user.name} />
            <AvatarFallback className="bg-primary/15 font-heading text-lg font-bold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-brand-deep sm:text-[28px] dark:text-emerald-50">
            You&apos;re already registered
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Currently signed in as{" "}
            <span className="font-semibold text-foreground">{user.name}</span> (
            {user.email}).
          </p>

          <div className="mt-7 flex w-full flex-col gap-3">
            <Button
              nativeButton={false}
              render={<Link href="/upcoming-events" />}
              className="h-11 w-full gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            >
              <span>Explore Upcoming Events</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
              className="h-11 w-full rounded-lg border-primary/25 text-sm font-semibold text-brand-deep hover:border-primary/45 hover:bg-accent hover:text-primary dark:text-emerald-100"
            >
              Go to Home
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={logout}
              className="mt-1 h-10 w-full cursor-pointer gap-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out to create another account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;

    const result = registerSchema.safeParse({
      name,
      email,
      photoURL,
      password,
    });

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (
          (key === "name" ||
            key === "email" ||
            key === "photoURL" ||
            key === "password") &&
          !nextErrors[key]
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);

      const firstError =
        nextErrors.password ??
        nextErrors.name ??
        nextErrors.email ??
        nextErrors.photoURL ??
        "Please fix the highlighted fields and try again.";

      toast.add({
        title: "Registration details incomplete",
        description: firstError,
        type: "error",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { data, error } = await authClient.signUp.email({
        name: result.data.name,
        email: result.data.email.toLowerCase(),
        password: result.data.password,
        image: result.data.photoURL,
      });

      if (error) {
        toast.add({
          title: "Registration failed",
          description:
            error.message ||
            "Unable to create your account right now. Please try again.",
          type: "error",
        });
        return;
      }

      await refetchSession();
      toast.add({
        title: "Account created!",
        description: `Welcome to GoodTogether, ${data?.user?.name || result.data.name}.`,
        type: "success",
      });
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.add({
        title: "Registration failed",
        description: "Unable to create your account right now. Please try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (isBusy) return;
    setIsGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });

      if (error) {
        const isProviderMissing =
          error.status === 404 ||
          /provider not found/i.test(error.message ?? "");

        toast.add({
          title: isProviderMissing
            ? "Google sign-up not configured"
            : "Google sign-up failed",
          description: isProviderMissing
            ? "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env and restart the server."
            : error.message ||
              "Could not connect with Google right now. Please try again.",
          type: "error",
        });
        setIsGoogleLoading(false);
      }
    } catch {
      toast.add({
        title: "Google sign-up failed",
        description: "Could not connect with Google right now. Please try again.",
        type: "error",
      });
      setIsGoogleLoading(false);
    }
  };

  const passwordRules = [
    {
      label: "6+ characters",
      met: passwordChecks.hasMinLength,
    },
    {
      label: "1 uppercase (A–Z)",
      met: passwordChecks.hasUppercase,
    },
    {
      label: "1 lowercase (a–z)",
      met: passwordChecks.hasLowercase,
    },
  ] as const;

  return (
    <div className="flex h-full flex-col justify-center rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] sm:p-8 lg:p-10 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
      <div className="mx-auto w-full max-w-md">
        {/* Header with circular mint badge + live avatar preview */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
              <UserPlus className="size-5" aria-hidden="true" />
            </div>

            <h1 className="mt-4 font-heading text-2xl leading-tight font-extrabold tracking-tight text-brand-deep sm:text-[30px] dark:text-emerald-50">
              Create your <span className="text-primary">account</span>
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Join GoodTogether to organize, volunteer, and track community
              service events near you.
            </p>
          </div>

          {/* Live Avatar Preview for photoURL */}
          <div className="flex shrink-0 flex-col items-center gap-1 pt-1">
            <Avatar className="size-13 ring-2 ring-primary/20">
              {previewSrc ? (
                <AvatarImage
                  src={previewSrc}
                  alt={name.trim() || "Profile preview"}
                />
              ) : null}
              <AvatarFallback className="bg-primary/12 font-heading text-sm font-bold text-primary">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-[10.5px] font-medium text-muted-foreground">
              Preview
            </span>
          </div>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-name"
              className="text-[13.5px] font-semibold text-foreground"
            >
              Full name
            </Label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Nusrat Jahan"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError("name");
                }}
                disabled={isBusy}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "register-name-error" : undefined
                }
                className="h-11 rounded-lg border-input bg-background/80 pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
              />
            </div>
            {errors.name && (
              <p
                id="register-name-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-email"
              className="text-[13.5px] font-semibold text-foreground"
            >
              Email address
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                disabled={isBusy}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
                className="h-11 rounded-lg border-input bg-background/80 pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
              />
            </div>
            {errors.email && (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* photoURL */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-photo-url"
              className="text-[13.5px] font-semibold text-foreground"
            >
              Photo URL
            </Label>
            <div className="relative">
              <ImageIcon
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-photo-url"
                name="photoURL"
                type="url"
                autoComplete="photo"
                placeholder="https://example.com/your-avatar.jpg"
                value={photoURL}
                onChange={(e) => {
                  setPhotoURL(e.target.value);
                  clearFieldError("photoURL");
                }}
                disabled={isBusy}
                aria-invalid={Boolean(errors.photoURL)}
                aria-describedby={
                  errors.photoURL ? "register-photo-url-error" : undefined
                }
                className="h-11 rounded-lg border-input bg-background/80 pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
              />
            </div>
            {errors.photoURL && (
              <p
                id="register-photo-url-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.photoURL}
              </p>
            )}
          </div>

          {/* Password + Live Assignment Requirement Checklist */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-password"
              className="text-[13.5px] font-semibold text-foreground"
            >
              Password
            </Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                disabled={isBusy}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password
                    ? "register-password-error register-password-rules"
                    : "register-password-rules"
                }
                className="h-11 rounded-lg border-input bg-background/80 pr-11 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isBusy}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Live Password Requirements */}
            <ul
              id="register-password-rules"
              aria-label="Password requirements"
              className="flex flex-wrap gap-x-3 gap-y-1.5 pt-1"
            >
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    "inline-flex items-center gap-1 text-[11.5px] font-medium transition-colors",
                    rule.met ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {rule.met ? (
                    <CheckCircle2
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="size-3.5 shrink-0 opacity-60"
                      aria-hidden="true"
                    />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>

            {errors.password && (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.password}
              </p>
            )}
          </div>

          {/* Primary Register Button */}
          <Button
            type="submit"
            disabled={isBusy}
            className="mt-1 h-11 w-full cursor-pointer gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <UserPlus className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="shrink-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Or sign up with
          </span>
          <Separator className="flex-1" />
        </div>

        {/* Google Sign Up */}
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={handleGoogleSignUp}
          className="h-11 w-full cursor-pointer gap-2.5 rounded-lg border-border bg-background text-sm font-semibold text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent/60 hover:text-brand-deep dark:bg-input/20 dark:hover:text-emerald-50"
        >
          {isGoogleLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <GoogleIcon className="size-[18px] shrink-0" />
              <span>Continue with Google</span>
            </>
          )}
        </Button>

        {/* Bidirectional Link to Login Page */}
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-semibold text-primary underline-offset-4 transition-colors hover:text-brand-deep hover:underline dark:hover:text-emerald-300"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
