"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, Heart, Users } from "lucide-react";
import { HeroSearchBar } from "@/components/home/hero-search-bar";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { getFileUrl } from "@/lib/files";

const HERO_IMAGE_SRC = getFileUrl("image", "hero-community.jpg", "banners");

export function HeroSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section
      aria-label="Community mission hero"
      className="relative pb-12 sm:pb-16"
    >
      {/* Hero Banner Backdrop Container */}
      <div className="relative mx-auto max-w-[1440px] overflow-hidden bg-[#f6faf7] lg:rounded-b-[28px] dark:bg-[#0a1410]">
        {/* Background Editorial Photo */}
        <div className="absolute inset-0">
          <Image
            src={HERO_IMAGE_SRC}
            alt="GoodTogether community volunteer smiling with a local child holding a warm winter sweater during a neighborhood clothing drive"
            fill
            preload
            sizes="(max-width: 1440px) 100vw, 1440px"
            className="object-cover object-[56%_22%] sm:object-[54%_20%] lg:object-[52%_18%]"
          />

          {/* Seamless left-to-right fade for crisp typography matching reference */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#f8fbf9] via-[#f8fbf9]/92 via-36% to-transparent dark:from-[#0a1410] dark:via-[#0a1410]/90 dark:via-38% dark:to-[#0a1410]/20"
          />

          {/* Extra legibility wash for narrow mobile viewports */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#f8fbf9]/88 via-[#f8fbf9]/65 to-[#f8fbf9]/30 lg:hidden dark:from-[#0a1410]/88 dark:via-[#0a1410]/70 dark:to-[#0a1410]/45"
          />
        </div>

        {/* Hero Foreground Content Grid */}
        <div className="relative z-10 mx-auto flex min-h-[500px] max-w-7xl flex-col justify-between gap-8 px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:min-h-[560px] lg:flex-row lg:items-center lg:px-8 lg:pt-14 lg:pb-28">
          {/* Left: Headline, Mission Subtitle & Dual CTAs */}
          <div className="max-w-[470px]">
            <h1 className="font-heading text-[38px] leading-[1.08] font-extrabold tracking-[-0.025em] text-brand-deep sm:text-[48px] lg:text-[54px] dark:text-emerald-50">
              Act together
              <br />
              for a stronger
              <br />
              <span className="text-primary">community</span>
            </h1>

            <p className="mt-5 max-w-[420px] text-[15px] leading-[1.65] text-foreground/85 sm:text-[16px] dark:text-emerald-50/80">
              Every week, neighbors unite across Bangladesh to organize winter
              clothes drives, tree plantations, and local cleanups that bring
              warmth, dignity, and lasting hope.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Button
                nativeButton={false}
                render={<Link href="/upcoming-events" />}
                className="h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
              >
                Explore Events
              </Button>

              {isAuthenticated ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/create-event" />}
                  className="h-11 gap-2 rounded-lg border-brand-deep/25 bg-background/95 px-6 text-sm font-semibold text-brand-deep shadow-xs backdrop-blur-xs transition-all hover:border-primary/45 hover:bg-accent hover:text-primary dark:border-emerald-200/25 dark:bg-card/90 dark:text-emerald-50"
                >
                  <span>Host an Event</span>
                  <CalendarPlus className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/register" />}
                  className="h-11 gap-2 rounded-lg border-brand-deep/25 bg-background/95 px-6 text-sm font-semibold text-brand-deep shadow-xs backdrop-blur-xs transition-all hover:border-primary/45 hover:bg-accent hover:text-primary dark:border-emerald-200/25 dark:bg-card/90 dark:text-emerald-50"
                >
                  <span>Join Us</span>
                  <Users className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>

          {/* Right: Floating "Every local act counts" Card */}
          <aside
            aria-label="Start a local initiative"
            className="w-full max-w-[320px] shrink-0 rounded-2xl bg-card/95 p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.22)] ring-1 ring-border/75 backdrop-blur-md lg:w-[252px] lg:self-center xl:w-[272px] dark:bg-card/92 dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.6)]"
          >
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
              <Heart className="size-5" aria-hidden="true" />
            </div>

            <h2 className="mt-4 font-heading text-[20px] leading-snug font-bold tracking-tight text-brand-deep dark:text-emerald-50">
              Every local act
              <br />
              counts
            </h2>

            <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
              Your initiative helps us reach more neighborhoods and support more
              families together.
            </p>

            <Button
              nativeButton={false}
              render={<Link href="/create-event" />}
              className="mt-5 h-10 w-full gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
            >
              <span>Create an Event</span>
              <Heart className="size-4" aria-hidden="true" />
            </Button>
          </aside>
        </div>
      </div>

      {/* Overlapping Event Quick-Finder Bar */}
      <HeroSearchBar />
    </section>
  );
}
