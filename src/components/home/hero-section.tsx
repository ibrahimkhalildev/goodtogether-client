"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { HeroAchievements } from "@/components/home/hero-achievements";
import { HeroSearchBar } from "@/components/home/hero-search-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { EventType } from "@/config/events";
import { useUpcomingEvents } from "@/hooks/use-upcoming-events";
import { getFileUrl } from "@/lib/files";
import { cn } from "@/lib/utils";

const HERO_IMAGE_SRC = getFileUrl(
  "image",
  "main-banner-img.jpg",
  "banners",
);

const QUICK_CAUSES: readonly {
  type: EventType;
  label: string;
}[] = [
  { type: "Donation", label: "Donation" },
  { type: "Cleanup", label: "Cleanup" },
  { type: "Plantation", label: "Plantation" },
  { type: "Food Drive", label: "Food Drive" },
];

const FALLBACK_VOLUNTEERS: readonly {
  name: string;
  initials: string;
  tone: string;
}[] = [
  { name: "Nusrat Ahmed", initials: "NA", tone: "bg-emerald-600 text-white" },
  { name: "Rafiq Karim", initials: "RK", tone: "bg-teal-700 text-white" },
  { name: "Tahmina Sultana", initials: "TS", tone: "bg-brand-deep text-emerald-100" },
  { name: "Mehedi Hasan", initials: "MH", tone: "bg-emerald-700 text-white" },
];

function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "GT";
}

export function HeroSection() {
  const router = useRouter();
  const { events: upcomingEvents } = useUpcomingEvents();
  const [selectedCause, setSelectedCause] =
    React.useState<EventType>("Donation");

  // Count live upcoming drives per quick-select cause
  const causeCounts = React.useMemo(() => {
    const counts = new Map<EventType, number>();
    for (const item of upcomingEvents) {
      counts.set(item.eventType, (counts.get(item.eventType) ?? 0) + 1);
    }
    return counts;
  }, [upcomingEvents]);

  // Surface up to 4 unique real organizers from live drives, falling back cleanly
  const volunteerAvatars = React.useMemo(() => {
    const seen = new Set<string>();
    const items: {
      key: string;
      name: string;
      photoURL?: string;
      initials: string;
      tone: string;
    }[] = [];

    for (const ev of upcomingEvents) {
      const emailKey = ev.creatorEmail.trim().toLowerCase();
      if (!emailKey || seen.has(emailKey)) continue;
      seen.add(emailKey);
      items.push({
        key: emailKey,
        name: ev.creatorName || "Community Organizer",
        photoURL: ev.creatorPhotoURL || undefined,
        initials: getInitials(ev.creatorName || "GT"),
        tone: FALLBACK_VOLUNTEERS[items.length % FALLBACK_VOLUNTEERS.length]
          .tone,
      });
      if (items.length >= 4) break;
    }

    for (const fallback of FALLBACK_VOLUNTEERS) {
      if (items.length >= 4) break;
      items.push({
        key: fallback.initials,
        name: fallback.name,
        initials: fallback.initials,
        tone: fallback.tone,
      });
    }

    return items;
  }, [upcomingEvents]);

  const selectedCauseCount = causeCounts.get(selectedCause) ?? 0;

  const handleQuickCauseNavigate = () => {
    router.push(`/upcoming-events?type=${encodeURIComponent(selectedCause)}`);
  };

  return (
    <section
      aria-label="Community mission hero"
      className="relative pb-8 sm:pb-12"
    >
      {/* Full-Bleed 100% Width Editorial Photo Banner */}
      <div className="relative w-full overflow-hidden bg-[#061c16]">
        {/* Editorial Community Photograph */}
        <div className="absolute inset-0">
          <Image
            src={HERO_IMAGE_SRC}
            alt="GoodTogether community volunteers smiling outdoors with blue cleanup bags during a neighborhood park cleanup drive"
            fill
            preload
            sizes="100vw"
            className="object-cover object-[50%_20%] sm:object-[50%_18%]"
          />

          {/* Cinematic left-to-right dark forest-teal vignette for crisp text over sunny foliage */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#041812]/92 via-[#06221b]/55 via-42% to-[#041812]/38"
          />

          {/* Soft vertical vignette for top/bottom separation */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#041812]/72 via-transparent to-[#041812]/24"
          />

          {/* Additional dark readability wash on narrow viewports */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#041812]/35 lg:hidden"
          />
        </div>

        {/* Hero Foreground Content Grid */}
        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl flex-col justify-between gap-8 px-4 pt-12 pb-24 sm:px-6 sm:pt-16 sm:pb-28 lg:min-h-[600px] lg:flex-row lg:items-center lg:px-8 lg:pt-16 lg:pb-32">
          {/* Left Column: Mission Pill, Bold Headline, Dual CTAs & Volunteer Stack */}
          <div className="max-w-[520px]">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-emerald-200 uppercase backdrop-blur-md">
              <Heart
                className="size-3.5 shrink-0 fill-emerald-400 text-emerald-400"
                aria-hidden="true"
              />
              <span>Community Social Platform</span>
            </p>

            <h1 className="mt-5 font-heading text-[38px] leading-[1.06] font-extrabold tracking-[-0.025em] text-white sm:text-[48px] lg:text-[56px]">
              Together, let&apos;s build
              <br />
              a better{" "}
              <span className="text-emerald-400">community</span>
            </h1>

            <p className="mt-5 max-w-[465px] text-[15px] leading-[1.7] text-emerald-50/88 sm:text-[16px]">
              We act every day to uplift local neighborhoods across Bangladesh
              through winter clothes distributions, cleanups, tree plantations,
              food drives, education, and healthcare.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Button
                nativeButton={false}
                render={<Link href="/upcoming-events" />}
                className="h-11.5 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-8px_rgba(16,185,129,0.55)] transition-all hover:bg-primary/90"
              >
                <span>Explore Events</span>
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Button>

              <Button
                nativeButton={false}
                render={<Link href="/create-event" />}
                className="h-11.5 gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-brand-deep shadow-sm transition-all hover:bg-emerald-50"
              >
                <span>Create an Event</span>
                <Heart
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
              </Button>
            </div>

            {/* Social Proof Volunteer Stack */}
            <div className="mt-7 flex items-center gap-3.5">
              <div className="flex -space-x-2.5">
                {volunteerAvatars.map((member) => (
                  <Avatar
                    key={member.key}
                    className="size-9.5 ring-2 ring-white/90 shadow-sm"
                  >
                    {member.photoURL ? (
                      <AvatarImage src={member.photoURL} alt={member.name} />
                    ) : null}
                    <AvatarFallback
                      className={cn(
                        "font-heading text-[11px] font-bold",
                        member.tone,
                      )}
                    >
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>

              <p className="text-[13px] leading-snug text-emerald-50/90">
                Join{" "}
                <span className="font-heading font-bold text-white">
                  1,450+ volunteers
                </span>
                <br />
                making a difference locally
              </p>
            </div>
          </div>

          {/* Right Column: Floating Quick-Cause Action Card */}
          <aside
            aria-label="Quick cause action card"
            className="w-full max-w-[340px] shrink-0 rounded-2xl border border-white/25 bg-white/97 p-5.5 text-brand-deep shadow-[0_28px_60px_-16px_rgba(0,0,0,0.52)] backdrop-blur-md sm:p-6 lg:w-[292px] lg:self-center xl:w-[310px] dark:border-emerald-300/20 dark:bg-card/96 dark:text-foreground"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-heading text-[20px] leading-[1.2] font-extrabold tracking-tight text-brand-deep dark:text-emerald-50">
                Every local act
                <br />
                makes a difference
              </h2>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <HeartHandshake className="size-4.5" aria-hidden="true" />
              </span>
            </div>

            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Choose a cause below and join active neighborhood drives near you.
            </p>

            {/* 4-Tile Interactive Cause Selector */}
            <div
              role="group"
              aria-label="Select a community cause"
              className="mt-4 grid grid-cols-2 gap-2"
            >
              {QUICK_CAUSES.map(({ type, label }) => {
                const active = selectedCause === type;
                const count = causeCounts.get(type) ?? 0;

                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCause(type)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border/90 bg-muted/45 text-brand-deep hover:border-primary/45 hover:bg-accent/70 dark:text-emerald-100",
                    )}
                  >
                    <span className="truncate">{label}</span>
                    {count > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold",
                          active
                            ? "bg-white/22 text-white"
                            : "bg-primary/12 text-primary",
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Functional Cause CTA */}
            <Button
              type="button"
              onClick={handleQuickCauseNavigate}
              className="mt-4 h-11 w-full cursor-pointer gap-2 rounded-xl bg-brand-deep text-sm font-semibold text-brand-deep-foreground shadow-sm transition-all hover:bg-brand-deep/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
            >
              <span>
                {selectedCauseCount > 0
                  ? `Explore ${selectedCause} (${selectedCauseCount})`
                  : `Explore ${selectedCause}`}
              </span>
              <Heart
                className="size-4 fill-current opacity-90"
                aria-hidden="true"
              />
            </Button>

            {/* Trust Micro-Footer */}
            <p className="mt-3.5 flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
              <ShieldCheck
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>100% verified community drives</span>
            </p>
          </aside>
        </div>
      </div>

      {/* Overlapping 3-Tab Functional Filter & Action Card */}
      <HeroSearchBar />

      {/* Split-Tone Community Achievement Strip */}
      <HeroAchievements />
    </section>
  );
}
