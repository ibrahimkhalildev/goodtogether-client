import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarPlus, Compass, MapPinOff } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

export const metadata: Metadata = {
  title: "Page Not Found — GoodTogether",
  description:
    "The GoodTogether page you are looking for could not be found. Return home or browse upcoming community service events.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f9f6] dark:bg-background">
      {/* Compact Brand Header */}
      <header className="border-b border-border/75 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo priority />
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-primary/25 bg-accent/45 px-4 text-xs font-semibold text-brand-deep transition-colors hover:border-brand-deep/40 hover:bg-accent hover:text-primary sm:text-sm dark:text-emerald-100"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main 404 Hero & Action Card */}
      <main className="flex flex-1 flex-col">
        <div className="relative overflow-hidden bg-brand-deep pt-14 pb-28 text-brand-deep-foreground sm:pt-18 sm:pb-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/14 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full bg-primary/20 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-emerald-200 uppercase">
              <MapPinOff className="size-3.5 text-emerald-300" aria-hidden="true" />
              <span>Error 404</span>
            </span>

            <h1 className="mt-4 font-heading text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
              Page <span className="text-emerald-300">Not Found</span>
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-base">
              The community route you visited doesn&apos;t exist or may have
              moved. Jump back to discover active local drives near you.
            </p>
          </div>
        </div>

        <div className="relative z-20 mx-auto -mt-16 w-full max-w-2xl px-4 pb-16 sm:px-6">
          <div className="rounded-3xl border border-border/80 bg-card p-7 text-center shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] sm:p-10 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.48)]">
            <p className="font-heading text-6xl font-black tracking-tight text-primary/25 sm:text-7xl">
              404
            </p>

            <h2 className="mt-2 font-heading text-xl font-bold text-brand-deep sm:text-2xl dark:text-emerald-50">
              Let&apos;s get you back to helping your community
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Explore upcoming neighborhood drives, host a new social service
              initiative, or head back to the GoodTogether homepage.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/upcoming-events"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-brand-deep px-5 text-sm font-semibold text-brand-deep-foreground shadow-sm transition-all hover:bg-brand-deep/90 dark:border-emerald-300/20"
              >
                <Compass className="size-4" aria-hidden="true" />
                <span>Upcoming Events</span>
              </Link>

              <Link
                href="/create-event"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                <span>Create Event</span>
              </Link>

              <Link
                href="/"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Return Home</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
