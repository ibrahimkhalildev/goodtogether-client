import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Filter,
  HeartHandshake,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { EVENT_TYPES } from "@/config/events";

export function PlatformFeatures() {
  return (
    <section
      id="features"
      aria-labelledby="platform-features-heading"
      className="relative scroll-mt-24 overflow-hidden py-14 sm:py-20"
    >
      {/* Subtle ambient background wash bridging Hero Achievements and Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#eef7f2]/75 to-transparent dark:via-emerald-950/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-32 size-96 -translate-y-1/2 rounded-full bg-primary/8 blur-3xl dark:bg-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-32 size-96 rounded-full bg-brand-leaf/10 blur-3xl dark:bg-brand-leaf/8"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Platform Features</span>
            </p>

            <h2
              id="platform-features-heading"
              className="mt-4 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight text-brand-deep sm:text-4xl lg:text-[42px] dark:text-emerald-50"
            >
              Built for{" "}
              <span className="text-primary">Grassroots Action</span>
            </h2>
          </div>

          <div className="max-w-md lg:pb-1">
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              A frictionless civic platform connecting compassionate neighbors
              across Bangladesh with direct, transparent local service drives.
            </p>
            <Link
              href="/upcoming-events"
              className="group mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep transition-colors hover:text-primary dark:text-emerald-200 dark:hover:text-emerald-300"
            >
              <span>See live community drives</span>
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Unique 12-Column Asymmetric Split-Tone Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Feature 01 — Featured Deep Forest-Teal Spotlight (7 cols) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-deep p-6 text-brand-deep-foreground shadow-[0_24px_55px_-18px_rgba(10,61,49,0.48)] ring-1 ring-white/12 transition-all duration-300 hover:-translate-y-1 sm:p-8 lg:col-span-7 dark:ring-emerald-300/20">
            {/* Ambient emerald glow + subtle corner watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-emerald-400/20 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
            />
            <Users
              aria-hidden="true"
              className="pointer-events-none absolute -right-5 -bottom-5 size-36 text-emerald-200/[0.06] transition-transform duration-500 group-hover:scale-105"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-400/18 text-emerald-300 ring-1 ring-emerald-300/30">
                    <Users className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-200">
                    Host in Minutes
                  </span>
                </div>

                <span className="font-mono text-xs font-semibold tracking-widest text-emerald-200/55">
                  01
                </span>
              </div>

              <h3 className="mt-6 font-heading text-2xl leading-snug font-extrabold tracking-tight text-white sm:text-[26px]">
                Community-Led Drives
              </h3>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-emerald-50/80 sm:text-[15px]">
                Every citizen can organize winter clothes distributions,
                neighborhood cleanups, tree plantations, and food drives in
                minutes with live card previews and clear venue guidance.
              </p>
            </div>

            {/* Interactive Category Showcase Dock inside Featured Card */}
            <div className="relative z-10 mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-white/7 p-4 backdrop-blur-xs sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-1.5">
                {EVENT_TYPES.map((type) => (
                  <span
                    key={type}
                    className="rounded-full border border-emerald-200/20 bg-white/8 px-2.5 py-1 text-[11px] font-medium text-emerald-100"
                  >
                    {type}
                  </span>
                ))}
              </div>

              <Link
                href="/create-event"
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:self-auto"
              >
                <span>Start a Drive</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Feature 02 — Crisp Elevated Card with Signature Left Accent Bar (5 cols) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-[0_18px_40px_-20px_rgba(10,61,49,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_50px_-20px_rgba(10,61,49,0.24)] sm:p-8 lg:col-span-5 dark:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-0 w-1 rounded-r-full bg-primary/80 transition-all duration-300 group-hover:inset-y-4 group-hover:bg-brand-deep dark:group-hover:bg-primary"
            />
            <CalendarCheck2
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-4 size-28 text-brand-deep/[0.045] transition-transform duration-500 group-hover:scale-105 dark:text-emerald-200/[0.05]"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/18 transition-colors duration-200 group-hover:bg-brand-deep group-hover:text-emerald-200 dark:group-hover:bg-primary dark:group-hover:text-primary-foreground">
                  <CalendarCheck2 className="size-5" aria-hidden="true" />
                </span>

                <span className="font-mono text-xs font-semibold tracking-widest text-muted-foreground/65">
                  02
                </span>
              </div>

              <h3 className="mt-6 font-heading text-xl leading-snug font-extrabold tracking-tight text-brand-deep sm:text-[22px] dark:text-emerald-50">
                One-Click Participation
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                Join verified initiatives in a single click—choose to volunteer
                on-site, donate supplies, or assist coordination—and track every
                RSVP in your personal schedule.
              </p>
            </div>

            {/* Mini Participation Receipt Preview */}
            <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-border/75 pt-4">
              <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-brand-deep dark:text-emerald-200">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  Instant RSVP
                </span>
                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                  Role Tracking
                </span>
              </div>

              <Link
                href="/joined-events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-brand-deep dark:hover:text-emerald-200"
              >
                <span>My Schedule</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Feature 03 — Soft Mint Tinted Surface Echoing Newsletter Card (5 cols) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-primary/18 bg-[#e5f4ed] p-6 shadow-[0_18px_40px_-20px_rgba(10,61,49,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 sm:p-8 lg:col-span-5 dark:border-emerald-300/15 dark:bg-[#102922] dark:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
            <ShieldCheck
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-4 size-28 text-brand-deep/[0.06] transition-transform duration-500 group-hover:scale-105 dark:text-emerald-200/[0.06]"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-deep text-emerald-200 shadow-xs">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>

                <span className="font-mono text-xs font-semibold tracking-widest text-brand-deep/50 dark:text-emerald-200/50">
                  03
                </span>
              </div>

              <h3 className="mt-6 font-heading text-xl leading-snug font-extrabold tracking-tight text-brand-deep sm:text-[22px] dark:text-emerald-50">
                Creator Controls
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-brand-deep/80 dark:text-emerald-100/75">
                Manage, edit, and monitor volunteer turnout for your own drives
                from a dedicated organizer dashboard backed by strict creator
                ownership checks.
              </p>
            </div>

            {/* Ownership Capabilities Strip */}
            <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-brand-deep/12 pt-4 dark:border-emerald-300/15">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep dark:text-emerald-200">
                <LockKeyhole
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                Owner-only edit &amp; delete
              </span>

              <Link
                href="/manage-events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-deep underline-offset-4 transition-colors hover:text-primary hover:underline dark:text-emerald-300"
              >
                <span>Dashboard</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Feature 04 — Wide Editorial Discovery Card with Interactive-Look Chips (7 cols) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-[0_18px_40px_-20px_rgba(10,61,49,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_50px_-20px_rgba(10,61,49,0.24)] sm:p-8 lg:col-span-7 dark:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-brand-deep via-primary to-brand-leaf opacity-85"
            />
            <Compass
              aria-hidden="true"
              className="pointer-events-none absolute -right-5 -bottom-5 size-36 text-brand-deep/[0.045] transition-transform duration-500 group-hover:scale-105 dark:text-emerald-200/[0.05]"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/18 transition-colors duration-200 group-hover:bg-brand-deep group-hover:text-emerald-200 dark:group-hover:bg-primary dark:group-hover:text-primary-foreground">
                    <Compass className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-primary/20 bg-accent/70 px-3 py-1 text-[11px] font-semibold text-brand-deep dark:text-emerald-200">
                    Always Current
                  </span>
                </div>

                <span className="font-mono text-xs font-semibold tracking-widest text-muted-foreground/65">
                  04
                </span>
              </div>

              <h3 className="mt-6 font-heading text-2xl leading-snug font-extrabold tracking-tight text-brand-deep sm:text-[26px] dark:text-emerald-50">
                Upcoming-Only Discovery
              </h3>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                Strict future-date filtering automatically hides expired drives
                so every listing you search by neighborhood, calendar date, or
                cause is active and ready for volunteers.
              </p>
            </div>

            {/* Discovery Highlights Bar */}
            <div className="relative z-10 mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-border/75 bg-muted/40 p-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-foreground/85">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1.5 shadow-2xs ring-1 ring-border/70">
                  <CalendarClock
                    className="size-3.5 text-primary"
                    aria-hidden="true"
                  />
                  Future-only dates
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1.5 shadow-2xs ring-1 ring-border/70">
                  <Filter
                    className="size-3.5 text-primary"
                    aria-hidden="true"
                  />
                  Area &amp; date filters
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1.5 shadow-2xs ring-1 ring-border/70">
                  <HeartHandshake
                    className="size-3.5 text-primary"
                    aria-hidden="true"
                  />
                  Zero platform fees
                </span>
              </div>

              <Link
                href="/upcoming-events"
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-brand-deep px-4 py-2 text-xs font-semibold text-brand-deep-foreground shadow-xs transition-colors hover:bg-brand-deep/90 sm:self-auto dark:border dark:border-emerald-300/20"
              >
                <span>Browse Events</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
