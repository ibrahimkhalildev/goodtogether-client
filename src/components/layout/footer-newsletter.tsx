"use client";

import * as React from "react";
import {
  CheckCircle2,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NEWSLETTER_PERKS = [
  "Weekly local drive alerts",
  "100% verified initiatives",
  "Unsubscribe anytime",
] as const;

export function FooterNewsletter() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = React.useState<string | null>(
    null,
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      setError("Please enter your email address to subscribe.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    setError(null);
    setSubscribedEmail(trimmed);
    setEmail("");

    toast.add({
      title: "Subscribed to GoodTogether!",
      description: `We'll send upcoming local drive alerts to ${trimmed}.`,
      type: "success",
    });
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="footer-newsletter-heading"
      className="relative z-20 -mb-24 scroll-mt-24 pt-12 sm:-mb-28 sm:pt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-[#e7f6ef] via-white to-[#d4eee3] p-6 shadow-[0_28px_65px_-20px_rgba(10,61,49,0.3)] sm:p-9 lg:px-12 lg:py-10 dark:border-emerald-300/20 dark:from-[#123329] dark:via-[#0f2b22] dark:to-[#153a2f] dark:shadow-[0_28px_65px_-20px_rgba(0,0,0,0.62)]">
            {/* Decorative ambient glows & subtle dot-grid texture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-20 size-72 rounded-full bg-primary/15 blur-3xl dark:bg-emerald-400/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -bottom-24 size-80 rounded-full bg-brand-leaf/18 blur-3xl dark:bg-primary/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(10,61,49,0.08)_1px,transparent_0)] [background-size:20px_20px] opacity-60 dark:bg-[radial-gradient(circle_at_1px_1px,rgba(167,243,208,0.08)_1px,transparent_0)]"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left 7 Columns: Editorial Headline & Value Cues */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-[11.5px] font-semibold tracking-wider text-primary uppercase dark:border-emerald-300/25 dark:bg-emerald-400/15 dark:text-emerald-200">
                  <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Weekly Community Dispatch</span>
                </div>

                <h2
                  id="footer-newsletter-heading"
                  className="mt-4 font-heading text-2xl leading-[1.16] font-extrabold tracking-tight text-brand-deep sm:text-3xl lg:text-[34px] dark:text-emerald-50"
                >
                  Never miss a{" "}
                  <span className="text-primary dark:text-emerald-300">
                    neighborhood drive
                  </span>
                </h2>

                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-brand-deep/75 sm:text-[15px] dark:text-emerald-100/80">
                  Get curated alerts for upcoming blanket distributions, tree
                  plantations, and neighborhood cleanups happening near you.
                </p>

                <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-brand-deep/80 dark:text-emerald-100/80">
                  {NEWSLETTER_PERKS.map((perk) => (
                    <li key={perk} className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className="size-3.5 shrink-0 text-primary dark:text-emerald-300"
                        aria-hidden="true"
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right 5 Columns: Interactive Subscription Dock */}
              <div className="lg:col-span-5">
                {subscribedEmail ? (
                  <div
                    role="status"
                    className="rounded-2xl border border-primary/25 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-emerald-300/25 dark:bg-[#0b211a]/90"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary dark:bg-emerald-400/20 dark:text-emerald-300">
                        <CheckCircle2 className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading text-base font-bold text-brand-deep dark:text-emerald-50">
                          You&apos;re on the list!
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground dark:text-emerald-100/75">
                          Community drive alerts will be sent to{" "}
                          <span className="font-semibold break-all text-brand-deep dark:text-emerald-200">
                            {subscribedEmail}
                          </span>
                          .
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubscribedEmail(null)}
                          className="mt-3 cursor-pointer text-xs font-semibold text-primary transition-colors hover:text-brand-deep hover:underline dark:text-emerald-300 dark:hover:text-emerald-200"
                        >
                          Use a different email
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-label="Subscribe to GoodTogether newsletter"
                    className="space-y-2.5"
                  >
                    <div
                      className={cn(
                        "flex flex-col gap-2 rounded-2xl border bg-white/95 p-1.5 shadow-[0_12px_30px_-12px_rgba(10,61,49,0.2)] transition-all focus-within:ring-3 sm:flex-row sm:items-center dark:bg-[#0b211a]/95",
                        error
                          ? "border-destructive/70 focus-within:border-destructive focus-within:ring-destructive/20"
                          : "border-brand-deep/15 focus-within:border-primary focus-within:ring-primary/25 dark:border-emerald-300/20",
                      )}
                    >
                      <label
                        htmlFor="footer-newsletter-email"
                        className="sr-only"
                      >
                        Your email address
                      </label>

                      <div className="relative flex min-w-0 flex-1 items-center">
                        <Mail
                          className="pointer-events-none absolute left-3.5 size-4 text-primary/80 dark:text-emerald-300/80"
                          aria-hidden="true"
                        />
                        <input
                          id="footer-newsletter-email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError(null);
                          }}
                          aria-invalid={Boolean(error)}
                          aria-describedby={
                            error
                              ? "footer-newsletter-error"
                              : "footer-newsletter-hint"
                          }
                          placeholder="Enter your email address..."
                          className="h-11 w-full min-w-0 bg-transparent pr-3 pl-10 text-sm text-brand-deep outline-none placeholder:text-brand-deep/50 dark:text-emerald-50 dark:placeholder:text-emerald-100/50"
                        />
                      </div>

                      <button
                        type="submit"
                        className="group inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-deep px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-deep/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
                      >
                        <span>Subscribe</span>
                        <Send
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {error ? (
                      <p
                        id="footer-newsletter-error"
                        role="alert"
                        className="pl-1 text-xs font-medium text-destructive"
                      >
                        {error}
                      </p>
                    ) : (
                      <p
                        id="footer-newsletter-hint"
                        className="flex items-center gap-1.5 pl-1 text-[11.5px] text-brand-deep/70 dark:text-emerald-100/65"
                      >
                        <ShieldCheck
                          className="size-3.5 shrink-0 text-primary dark:text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>
                          Join 1,450+ neighbors receiving verified weekly updates.
                        </span>
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
    </section>
  );
}
