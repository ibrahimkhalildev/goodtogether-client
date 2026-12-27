import {
  CalendarCheck2,
  HeartHandshake,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AchievementItem {
  value: string;
  label: string;
  caption: string;
  icon: typeof Users;
  featured?: boolean;
}

const COMMUNITY_ACHIEVEMENTS: readonly AchievementItem[] = [
  {
    value: "1,450+",
    label: "Active Volunteers",
    caption: "Across 18 Dhaka areas",
    icon: Users,
    featured: true,
  },
  {
    value: "185+",
    label: "Events Completed",
    caption: "Relief, cleanup & plantation",
    icon: CalendarCheck2,
  },
  {
    value: "24,000+",
    label: "Lives Impacted",
    caption: "Families & neighbors reached",
    icon: HeartHandshake,
  },
  {
    value: "100%",
    label: "Community Driven",
    caption: "Verified local initiatives",
    icon: ShieldCheck,
  },
];

export function HeroAchievements() {
  return (
    <div
      aria-label="GoodTogether community achievements"
      className="relative z-10 mx-auto mt-6 max-w-5xl px-4 sm:mt-8 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {COMMUNITY_ACHIEVEMENTS.map(
          ({ value, label, caption, icon: Icon, featured }) => (
            <article
              key={label}
              className={cn(
                "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 sm:p-5",
                featured
                  ? "bg-brand-deep text-brand-deep-foreground shadow-[0_18px_38px_-14px_rgba(10,61,49,0.45)] ring-1 ring-white/12 dark:ring-emerald-300/20"
                  : "border border-border/80 bg-card text-card-foreground shadow-[0_12px_30px_-16px_rgba(10,61,49,0.14)] hover:border-primary/40 hover:shadow-[0_18px_36px_-16px_rgba(10,61,49,0.2)] dark:shadow-[0_12px_30px_-16px_rgba(0,0,0,0.4)]",
              )}
            >
              {/* Soft decorative corner glow on featured card */}
              {featured ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-emerald-400/20 blur-2xl"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-3.5 left-0 w-[3px] rounded-r-full bg-primary/75 transition-all duration-200 group-hover:inset-y-2.5 group-hover:bg-brand-deep dark:group-hover:bg-primary"
                />
              )}

              {/* Subtle oversized watermark icon in bottom-right corner */}
              <Icon
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -right-2.5 -bottom-2.5 size-16 transition-transform duration-300 group-hover:scale-110",
                  featured
                    ? "text-emerald-200/[0.08]"
                    : "text-brand-deep/[0.05] dark:text-emerald-200/[0.06]",
                )}
              />

              {/* Top row: Icon badge + live indicator on featured */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl transition-colors",
                    featured
                      ? "bg-emerald-400/18 text-emerald-300 ring-1 ring-emerald-300/25"
                      : "bg-primary/10 text-primary ring-1 ring-primary/15 group-hover:bg-brand-deep group-hover:text-emerald-200 dark:group-hover:bg-primary dark:group-hover:text-primary-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>

                {featured && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-200 uppercase">
                    <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" />
                    Active
                  </span>
                )}
              </div>

              {/* Metric Value + Labels */}
              <div className="relative z-10 mt-4">
                <p
                  className={cn(
                    "font-heading text-2xl leading-none font-extrabold tracking-tight sm:text-[28px]",
                    featured
                      ? "text-white"
                      : "text-brand-deep dark:text-emerald-50",
                  )}
                >
                  {value}
                </p>

                <p
                  className={cn(
                    "mt-1.5 text-[13px] font-semibold",
                    featured ? "text-emerald-100" : "text-foreground/90",
                  )}
                >
                  {label}
                </p>

                <p
                  className={cn(
                    "mt-0.5 text-[11px] leading-snug",
                    featured
                      ? "text-emerald-100/70"
                      : "text-muted-foreground",
                  )}
                >
                  {caption}
                </p>
              </div>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
