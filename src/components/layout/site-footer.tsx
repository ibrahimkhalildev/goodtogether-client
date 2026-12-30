import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { BackToTopButton } from "@/components/layout/back-to-top-button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { FooterNewsletter } from "@/components/layout/footer-newsletter";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XLogoIcon,
  YouTubeIcon,
} from "@/components/layout/social-icons";
import {
  FOOTER_CAUSE_ITEMS,
  FOOTER_CONTACT_INFO,
  FOOTER_GET_INVOLVED_ITEMS,
  MAIN_NAV_ITEMS,
} from "@/config/navigation";

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: FacebookIcon,
  },
  {
    label: "X",
    href: "https://x.com",
    icon: XLogoIcon,
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: InstagramIcon,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: LinkedInIcon,
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: YouTubeIcon,
  },
] as const;

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-heading text-xs font-bold tracking-[0.14em] text-emerald-200 uppercase">
      <span
        aria-hidden="true"
        className="h-0.5 w-3.5 rounded-full bg-emerald-300/80"
      />
      <span>{children}</span>
    </h2>
  );
}

export function SiteFooter() {
  return (
    <footer className="w-full">
      {/* Overlapping Top-Footer Newsletter Card */}
      <FooterNewsletter />

      {/* Single Seamless Deep Forest-Teal Footer Surface */}
      <div className="relative overflow-hidden bg-brand-deep text-brand-deep-foreground">
        {/* Seamless Soft Ambient Radial Glows (fade to transparent before edges — zero clipping seams) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 52% 42% at 86% 42%, rgba(52, 211, 153, 0.11), transparent 72%), radial-gradient(ellipse 48% 42% at 14% 78%, rgba(16, 185, 129, 0.12), transparent 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(167,243,208,0.08)_1px,transparent_0)] [background-size:24px_24px] opacity-40"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-34 sm:px-6 sm:pt-40 lg:px-8 lg:pt-42">
          {/* Civic Quick-Action Ribbon */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.045] px-5 py-4 backdrop-blur-xs sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-start gap-3 sm:items-center">
              <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-300/25 sm:mt-0">
                <HeartHandshake className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-heading text-sm font-bold text-white sm:text-[15px]">
                  Ready to spark change in your neighborhood?
                </p>
                <p className="mt-0.5 text-xs text-emerald-100/75">
                  Organize a verified local drive in minutes or join neighbors
                  making real impact across Bangladesh.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
              <Link
                href="/create-event"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
              >
                <PlusCircle className="size-3.5" aria-hidden="true" />
                <span>Host a Drive</span>
              </Link>

              <Link
                href="/upcoming-events"
                className="group inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/18 bg-white/8 px-4 text-xs font-semibold text-white transition-all hover:border-emerald-300/40 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
              >
                <span>Explore Events</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Main 12-Column Editorial Footer Grid */}
          <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Columns 1–4: Brand Identity, Mission, Trust Pill & Social Dock */}
            <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
              <BrandLogo variant="inverted" />

              <p className="mt-4 max-w-sm text-sm leading-[1.75] text-emerald-50/78">
                Acting together to support neighbors in need and build a
                cleaner, kinder, and more resilient community across Bangladesh.
              </p>

              {/* Grassroots Trust Badge */}
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-medium text-emerald-200">
                <ShieldCheck
                  className="size-3.5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>100% Community-Driven • Verified Drives</span>
              </div>

              {/* Elevated Social Media Dock */}
              <div className="mt-6">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-emerald-200/70 uppercase">
                  Connect with us
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow GoodTogether on ${label}`}
                      className="inline-flex size-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-emerald-100/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/40 hover:bg-emerald-400/20 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Columns 5–6: Navigation */}
            <div className="lg:col-span-2">
              <FooterHeading>Explore</FooterHeading>
              <ul className="mt-5 space-y-2.5">
                {MAIN_NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-emerald-50/78 transition-colors hover:text-white focus-visible:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1 rounded-full bg-emerald-300/45 transition-all duration-200 group-hover:w-2.5 group-hover:bg-emerald-300"
                      />
                      <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Columns 7–8: Get Involved */}
            <div className="lg:col-span-2">
              <FooterHeading>Get Involved</FooterHeading>
              <ul className="mt-5 space-y-2.5">
                {FOOTER_GET_INVOLVED_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-emerald-50/78 transition-colors hover:text-white focus-visible:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1 rounded-full bg-emerald-300/45 transition-all duration-200 group-hover:w-2.5 group-hover:bg-emerald-300"
                      />
                      <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Columns 9–12: Cause Pills + Compact Contact Card */}
            <div className="space-y-4 sm:col-span-2 lg:col-span-4">
              {/* Interactive Cause Chips */}
              <div>
                <FooterHeading>Our Causes</FooterHeading>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {FOOTER_CAUSE_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-emerald-50/90 transition-all hover:border-emerald-300/45 hover:bg-emerald-400/20 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        className="size-3 text-emerald-300/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-200"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Compact Contact & HQ Card */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.045] px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <FooterHeading>Community Desk</FooterHeading>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-200">
                    <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" />
                    Dhaka HQ
                  </span>
                </div>

                <ul className="mt-2.5 space-y-2 text-xs text-emerald-50/80">
                  <li className="flex items-center gap-2 leading-snug">
                    <MapPin
                      className="size-3.5 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {FOOTER_CONTACT_INFO.addressLine1},{" "}
                      {FOOTER_CONTACT_INFO.addressLine2}
                    </span>
                  </li>

                  <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <a
                      href={FOOTER_CONTACT_INFO.phoneHref}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white focus-visible:underline focus-visible:outline-none"
                    >
                      <Phone
                        className="size-3.5 shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                      <span>{FOOTER_CONTACT_INFO.phone}</span>
                    </a>

                    <a
                      href={FOOTER_CONTACT_INFO.emailHref}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white focus-visible:underline focus-visible:outline-none"
                    >
                      <Mail
                        className="size-3.5 shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                      <span>{FOOTER_CONTACT_INFO.email}</span>
                    </a>
                  </li>

                  <li className="flex items-center gap-1.5 border-t border-white/10 pt-2 text-[11.5px] font-medium text-emerald-200/90">
                    <Clock
                      className="size-3.5 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>Support Hours: {FOOTER_CONTACT_INFO.hours}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Signature Oversized Architectural Brand Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none mt-10 overflow-hidden select-none sm:mt-12"
          >
            <p className="text-center font-heading text-[clamp(2.5rem,11vw,8.75rem)] leading-[0.84] font-black tracking-[-0.045em] whitespace-nowrap text-white/[0.04]">
              GOODTOGETHER
            </p>
          </div>
        </div>

        {/* Bottom Copyright, Legal & Back-to-Top Bar */}
        <div className="relative z-10 border-t border-white/12 bg-black/15">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 text-xs text-emerald-50/70 sm:flex-row sm:px-6 lg:px-8">
            <p className="text-center sm:text-left">
              © 2026{" "}
              <span className="font-semibold text-white">GoodTogether</span> —
              Developed by{" "}
              <a
                href="https://www.uppercodes.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:underline focus-visible:outline-none"
              >
                UpperCodes IT Solution
              </a>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                href="/#features"
                className="transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
              >
                Community Guidelines
              </Link>
              <Link
                href="/#gallery"
                className="transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
              >
                Past Impact
              </Link>
              <Link
                href="/upcoming-events"
                className="transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
              >
                Transparency
              </Link>
              <BackToTopButton />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
