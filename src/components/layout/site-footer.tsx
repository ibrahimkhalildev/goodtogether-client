import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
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

export function SiteFooter() {
  return (
    <footer className="w-full">
      {/* Overlapping Top-Footer Newsletter Card */}
      <FooterNewsletter />

      {/* Main Deep Forest-Teal Footer Surface */}
      <div className="w-full bg-brand-deep text-brand-deep-foreground">
        {/* Main 5-Column Footer Content */}
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Identity, Mission & Social Links */}
          <div className="sm:col-span-2 lg:col-span-3 lg:pr-4">
            <BrandLogo variant="inverted" />

            <p className="mt-4 max-w-xs text-[13.5px] leading-[1.7] text-emerald-50/75">
              Acting together to support neighbors in need and build a cleaner,
              kinder, and more resilient community across Bangladesh.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow GoodTogether on ${label}`}
                  className="inline-flex size-9 items-center justify-center rounded-lg bg-white/6 text-emerald-100/85 ring-1 ring-white/10 transition-all hover:bg-emerald-400/20 hover:text-emerald-200 hover:ring-emerald-300/35 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5">
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[13.5px] text-emerald-50/75 transition-colors hover:text-emerald-200 focus-visible:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Get Involved */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white">
              Get Involved
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_GET_INVOLVED_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[13.5px] text-emerald-50/75 transition-colors hover:text-emerald-200 focus-visible:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Our Causes */}
          <div className="lg:col-span-2">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white">
              Our Causes
            </h2>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_CAUSE_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[13.5px] text-emerald-50/75 transition-colors hover:text-emerald-200 focus-visible:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Contact */}
          <div className="lg:col-span-3">
            <h2 className="font-heading text-sm font-bold tracking-wide text-white">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-[13.5px] text-emerald-50/75">
              <li className="flex items-start gap-2.5 leading-relaxed">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>
                  {FOOTER_CONTACT_INFO.addressLine1}
                  <br />
                  {FOOTER_CONTACT_INFO.addressLine2}
                </span>
              </li>

              <li>
                <a
                  href={FOOTER_CONTACT_INFO.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                >
                  <Phone
                    className="size-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>{FOOTER_CONTACT_INFO.phone}</span>
                </a>
              </li>

              <li>
                <a
                  href={FOOTER_CONTACT_INFO.emailHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
                >
                  <Mail
                    className="size-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>{FOOTER_CONTACT_INFO.email}</span>
                </a>
              </li>

              <li className="flex items-center gap-2.5 font-medium text-emerald-300">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                <span>{FOOTER_CONTACT_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Legal Bar */}
      <div className="border-t border-white/12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-emerald-50/65 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 GoodTogether — All rights reserved.</p>

          <div className="flex items-center gap-6">
            <Link
              href="/#features"
              className="transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
            >
              Community Guidelines
            </Link>
            <Link
              href="/upcoming-events"
              className="transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
            >
              Transparency &amp; Impact
            </Link>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
