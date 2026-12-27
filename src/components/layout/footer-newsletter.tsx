import { Mail, Send } from "lucide-react";

export function FooterNewsletter() {
  return (
    <section
      id="newsletter"
      aria-label="Newsletter signup"
      className="relative scroll-mt-24 pt-10 sm:pt-14"
    >
      {/* Split backdrop wrapper: dark footer begins cleanly at the vertical midpoint of the card */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-brand-deep"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#d6ece4] px-6 py-7 shadow-[0_18px_40px_-14px_rgba(10,61,49,0.22)] ring-1 ring-primary/15 sm:px-10 sm:py-8 lg:flex-row lg:items-center lg:gap-10 lg:px-12 lg:py-9 dark:bg-[#133229] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.5)] dark:ring-emerald-300/15">
            {/* Left: Circular envelope badge + copy */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex size-15 shrink-0 items-center justify-center rounded-full bg-[#b8dfd1] text-brand-deep sm:size-[70px] dark:bg-emerald-400/18 dark:text-emerald-300">
                <Mail className="size-7 stroke-[1.75] sm:size-8" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <h2 className="font-heading text-xl leading-[1.2] font-extrabold tracking-tight text-brand-deep sm:text-2xl dark:text-emerald-50">
                  Stay informed about
                  <br className="hidden sm:inline" /> our local drives
                </h2>
                <p className="mt-1.5 max-w-[320px] text-[13px] leading-relaxed text-brand-deep/75 dark:text-emerald-100/75">
                  Subscribe to our newsletter for upcoming community events and
                  volunteer calls.
                </p>
              </div>
            </div>

            {/* Right: Joined white email input + deep forest-teal submit button (static design) */}
            <div
              role="group"
              aria-label="Newsletter email input"
              className="flex w-full flex-col gap-2.5 sm:flex-row sm:gap-0 lg:max-w-[440px] lg:shrink-0"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Your email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Your email address"
                className="h-12 w-full min-w-0 flex-1 rounded-xl border border-brand-deep/12 bg-white px-4 text-sm text-brand-deep shadow-2xs outline-none placeholder:text-brand-deep/50 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/35 sm:rounded-r-none sm:border-r-0 dark:border-emerald-300/15 dark:bg-[#0c201a] dark:text-emerald-50 dark:placeholder:text-emerald-100/50"
              />
              <button
                type="button"
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-deep/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:rounded-l-none dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
              >
                <span>Subscribe</span>
                <Send className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
