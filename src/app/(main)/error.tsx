"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MainRouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  React.useEffect(() => {
    console.error("GoodTogether route error:", error);
  }, [error]);

  return (
    <div className="w-full bg-[#f4f9f6] pb-16 dark:bg-background">
      <div className="relative overflow-hidden bg-brand-deep pt-12 pb-24 text-brand-deep-foreground sm:pt-14 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-emerald-400/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-emerald-200 uppercase">
            <AlertTriangle
              className="size-3.5 text-amber-300"
              aria-hidden="true"
            />
            <span>Unexpected Error</span>
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Something went <span className="text-emerald-300">wrong</span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-lg text-sm text-emerald-50/80 sm:text-[15px]">
            We encountered a temporary issue loading this page. You can retry
            immediately or head back to the home page.
          </p>
        </div>
      </div>

      <div className="relative z-20 mx-auto -mt-14 max-w-xl px-4 sm:px-6">
        <div className="rounded-3xl border border-border/80 bg-card p-7 text-center shadow-[0_24px_55px_-16px_rgba(10,61,49,0.16)] sm:p-9 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.48)]">
          <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>

          <h2 className="mt-4 font-heading text-xl font-bold text-brand-deep dark:text-emerald-50">
            Unable to render this section right now
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your session and community data remain safe. Try reloading this
            view below.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              onClick={() => retry()}
              className="h-11 cursor-pointer gap-2 rounded-xl border border-white/10 bg-brand-deep px-6 text-sm font-semibold text-brand-deep-foreground shadow-sm hover:bg-brand-deep/90 dark:border-emerald-300/20"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Try Again</span>
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
              className="h-11 gap-2 rounded-xl border-primary/25 px-5 text-sm font-semibold text-brand-deep hover:bg-accent hover:text-primary dark:text-emerald-100"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
