import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { RegisterShowcase } from "@/components/auth/register-showcase";
import { RegisterFormSkeleton } from "@/components/auth/register-skeleton";

export const metadata: Metadata = {
  title: "Register — GoodTogether",
  description:
    "Create your GoodTogether account to organize, join, and track local social development events in your community.",
};

export default function RegisterPage() {
  return (
    <AuthPageShell ariaLabel="Register for GoodTogether">
      <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left on desktop: Editorial Volunteer Showcase Card */}
        <div className="order-2 lg:order-1 lg:col-span-6">
          <RegisterShowcase />
        </div>

        {/* Right on desktop (top on mobile): Register Form Card */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <Suspense fallback={<RegisterFormSkeleton />}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </AuthPageShell>
  );
}
