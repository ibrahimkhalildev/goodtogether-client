import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginShowcase } from "@/components/auth/login-showcase";
import { LoginFormSkeleton } from "@/components/auth/login-skeleton";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const metadata: Metadata = {
  title: "Login — GoodTogether",
  description:
    "Sign in to your GoodTogether account to create, join, and manage local social development events.",
};

export default function LoginPage() {
  return (
    <section
      aria-label="Login to GoodTogether"
      className="relative flex min-h-svh flex-1 flex-col overflow-hidden bg-[#f4f9f6] dark:bg-background"
    >
      {/* Subtle template-matched emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/8 blur-3xl dark:bg-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-brand-leaf/10 blur-3xl dark:bg-brand-leaf/8"
      />

      {/* Minimal standalone bar (replaces the site header on auth pages) */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <BrandLogo priority />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground/75 transition-colors outline-none hover:bg-accent hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Centered split card */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left on desktop: Editorial Volunteer Showcase Card */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            <LoginShowcase />
          </div>

          {/* Right on desktop (top on mobile): Login Form Card */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <Suspense fallback={<LoginFormSkeleton />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Tiny legal line instead of the full footer */}
      <p className="relative z-10 pb-5 text-center text-xs text-muted-foreground">
        © GoodTogether · Together We Care, Together We Change
      </p>
    </section>
  );
}
