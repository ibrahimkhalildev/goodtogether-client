import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { LoginForm } from "@/components/auth/login-form";
import { LoginShowcase } from "@/components/auth/login-showcase";
import { LoginFormSkeleton } from "@/components/auth/login-skeleton";

export const metadata: Metadata = {
  title: "Login — GoodTogether",
  description:
    "Sign in to your GoodTogether account to create, join, and manage local social development events.",
};

export default function LoginPage() {
  return (
    <AuthPageShell ariaLabel="Login to GoodTogether">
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
    </AuthPageShell>
  );
}
