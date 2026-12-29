"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";
import { LoginFormSkeleton } from "@/components/auth/login-skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import {
  clearPendingOAuthToast,
  markPendingOAuthToast,
} from "@/lib/auth-toast";
import {
  buildAuthRouteWithCallback,
  getSafeCallbackUrl,
  loginSchema,
} from "@/lib/validators/auth";

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isPending, refetchSession } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const registerHref = buildAuthRouteWithCallback("/register", callbackUrl);
  const isBusy = isSubmitting || isGoogleLoading;

  React.useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(callbackUrl);
    }
  }, [isPending, isAuthenticated, callbackUrl, router]);

  if (isPending || isAuthenticated) {
    return <LoginFormSkeleton />;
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

    const result = loginSchema.safeParse({ email, password });

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if ((key === "email" || key === "password") && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      toast.add({
        title: "Please check your credentials",
        description:
          nextErrors.email ??
          nextErrors.password ??
          "Enter a valid email and password to continue.",
        type: "error",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: result.data.email.toLowerCase(),
        password: result.data.password,
      });

      if (error) {
        toast.add({
          title: "Login failed",
          description:
            error.message || "Invalid email or password. Please try again.",
          type: "error",
        });
        return;
      }

      await refetchSession();
      toast.add({
        title: "Welcome back!",
        description: `Signed in as ${data?.user?.name || result.data.email}.`,
        type: "success",
      });
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      toast.add({
        title: "Login failed",
        description: "Could not sign in right now. Please try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;
    setIsGoogleLoading(true);
    markPendingOAuthToast("login");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });

      if (error) {
        clearPendingOAuthToast();
        const isProviderMissing =
          error.status === 404 ||
          /provider not found/i.test(error.message ?? "");

        toast.add({
          title: isProviderMissing
            ? "Google sign-in not configured"
            : "Google sign-in failed",
          description: isProviderMissing
            ? "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env and restart the server."
            : error.message ||
              "Unable to complete Google sign-in. Please try again.",
          type: "error",
        });
        setIsGoogleLoading(false);
      }
    } catch {
      clearPendingOAuthToast();
      toast.add({
        title: "Google sign-in failed",
        description: "Unable to complete Google sign-in. Please try again.",
        type: "error",
      });
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col justify-center rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.14)] sm:p-8 lg:p-10 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.45)]">
      <div className="mx-auto w-full max-w-md">
        {/* Card icon badge echoing template floating card */}
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
          <HeartHandshake className="size-5" aria-hidden="true" />
        </div>

        <h1 className="mt-4 font-heading text-2xl leading-tight font-extrabold tracking-tight text-brand-deep sm:text-[30px] dark:text-emerald-50">
          Welcome <span className="text-primary">back</span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in to your GoodTogether account to create, join, and manage local
          community events.
        </p>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
          {/* Email */}
          <div className="space-y-1.5">
            <Label
              htmlFor="login-email"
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
                id="login-email"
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
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className="h-11 rounded-lg border-input bg-background/80 pr-3.5 pl-10 text-sm shadow-2xs transition-colors focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-input/25"
              />
            </div>
            {errors.email && (
              <p
                id="login-email-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Password (no Forgot Password link per assignment instructions) */}
          <div className="space-y-1.5">
            <Label
              htmlFor="login-password"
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
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                disabled={isBusy}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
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
            {errors.password && (
              <p
                id="login-password-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.password}
              </p>
            )}
          </div>

          {/* Primary Login Button */}
          <Button
            type="submit"
            disabled={isBusy}
            className="h-11 w-full cursor-pointer gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <LogIn className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="shrink-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Or continue with
          </span>
          <Separator className="flex-1" />
        </div>

        {/* Google Login */}
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={handleGoogleSignIn}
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
              <span>Login with Google</span>
            </>
          )}
        </Button>

        {/* Link to Register Page */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-primary underline-offset-4 transition-colors hover:text-brand-deep hover:underline dark:hover:text-emerald-300"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
