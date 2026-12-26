import Image from "next/image";
import Link from "next/link";
import { getFileUrl } from "@/lib/files";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  priority?: boolean;
}

const LOGO_SRC = encodeURI(
  getFileUrl("image", "GetTogather Logo.png", "logo"),
);

export function BrandLogo({
  className,
  showTagline = true,
  priority = false,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
      aria-label="GoodTogether Home"
    >
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-primary/15 transition-transform duration-200 group-hover:scale-[1.03]">
        <Image
          src={LOGO_SRC}
          alt="GoodTogether logo"
          width={44}
          height={44}
          preload={priority}
          className="size-11 object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[19px] font-extrabold tracking-tight text-brand-deep transition-colors group-hover:text-primary dark:text-emerald-50">
          Good<span className="text-primary">Together</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10.5px] font-medium tracking-[0.04em] text-muted-foreground">
            Together We Care
          </span>
        )}
      </span>
    </Link>
  );
}
