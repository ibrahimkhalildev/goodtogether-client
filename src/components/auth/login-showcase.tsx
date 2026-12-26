import Image from "next/image";
import { CalendarCheck, ShieldCheck, Users } from "lucide-react";
import { getFileUrl } from "@/lib/files";

const LOGIN_BANNER_SRC = getFileUrl(
  "image",
  "login-community.jpg",
  "banners",
);

const COMMUNITY_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Verified drives",
    description: "Every event is backed by local organizers.",
  },
  {
    icon: Users,
    title: "12,500+ reached",
    description: "Neighbors uniting across Bangladesh.",
  },
  {
    icon: CalendarCheck,
    title: "Live tracking",
    description: "Manage created and joined events easily.",
  },
] as const;

export function LoginShowcase() {
  return (
    <aside
      aria-label="GoodTogether community impact"
      className="relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-3xl bg-brand-deep shadow-[0_24px_55px_-16px_rgba(10,61,49,0.22)] ring-1 ring-border/60 lg:min-h-[600px] dark:shadow-[0_24px_55px_-16px_rgba(0,0,0,0.55)]"
    >
      {/* Community Volunteer Background Photo */}
      <Image
        src={LOGIN_BANNER_SRC}
        alt="Bangladeshi community volunteers in forest-green shirts planting saplings together in a sunlit neighborhood park"
        fill
        preload
        sizes="(max-width: 1024px) 100vw, 560px"
        className="object-cover object-[50%_20%]"
      />

      {/* Gentle bottom-weighted veil for clean overlay legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/35 to-transparent"
      />

      {/* Template-matched dark forest-teal overlay card */}
      <div className="relative z-10 m-4 rounded-2xl border border-white/15 bg-brand-deep/88 p-6 text-brand-deep-foreground shadow-lg backdrop-blur-md sm:m-6 sm:p-7">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
          Local Impact Network
        </p>

        <h2 className="mt-2 font-heading text-2xl leading-[1.18] font-extrabold tracking-tight text-white sm:text-[28px]">
          Every sign-in sparks a{" "}
          <span className="text-emerald-300">positive</span> change
        </h2>

        <p className="mt-2.5 max-w-md text-[13.5px] leading-relaxed text-emerald-50/85 sm:text-sm">
          Sign in to launch neighborhood initiatives, join upcoming drives, and
          keep track of every community event you support.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/12 pt-5 sm:grid-cols-3">
          {COMMUNITY_HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/18 text-emerald-300 ring-1 ring-emerald-300/25">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-emerald-50/75">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
