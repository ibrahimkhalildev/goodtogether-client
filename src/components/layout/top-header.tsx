import { Phone, ShieldCheck, Sparkles, Users } from "lucide-react";
import { TOP_HEADER_CONTACT } from "@/config/navigation";

export function TopHeader() {
  return (
    <div className="w-full border-b border-white/10 bg-brand-deep text-brand-deep-foreground">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 text-xs font-medium sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck
            className="size-3.5 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span>Verified Community Platform</span>
        </div>

        <div className="hidden items-center gap-1.5 whitespace-nowrap md:flex">
          <Users
            className="size-3.5 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span>12,500+ Citizens Reached</span>
        </div>

        <div className="hidden items-center gap-1.5 whitespace-nowrap lg:flex">
          <Sparkles
            className="size-3.5 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span>Transparent Local Impact</span>
        </div>

        <a
          href={TOP_HEADER_CONTACT.href}
          className="inline-flex items-center gap-1.5 whitespace-nowrap text-brand-deep-foreground/95 transition-colors hover:text-emerald-200 focus-visible:underline focus-visible:outline-none"
        >
          <Phone
            className="size-3.5 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{TOP_HEADER_CONTACT.label}</span>
          <span className="sm:hidden">{TOP_HEADER_CONTACT.phone}</span>
        </a>
      </div>
    </div>
  );
}
