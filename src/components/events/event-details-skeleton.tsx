import { Skeleton } from "@/components/ui/skeleton";

export function EventDetailsSkeleton() {
  return (
    <div
      aria-label="Loading event details"
      className="w-full bg-[#f4f9f6] pb-16 dark:bg-background"
    >
      {/* Top Deep Forest-Teal Banner Skeleton */}
      <div className="w-full bg-brand-deep pt-8 pb-24 sm:pt-10 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-8 w-44 rounded-full bg-white/15" />
            <Skeleton className="h-8 w-28 rounded-full bg-white/12" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Skeleton className="h-6 w-24 rounded-full bg-white/15" />
            <Skeleton className="h-6 w-28 rounded-full bg-white/12" />
          </div>

          <Skeleton className="mt-4 h-11 w-[560px] max-w-full bg-white/15" />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Skeleton className="h-4 w-36 bg-white/12" />
            <Skeleton className="h-4 w-40 bg-white/12" />
            <Skeleton className="h-4 w-32 bg-white/12" />
          </div>
        </div>
      </div>

      {/* Overlapping 2-Column Content Skeleton */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Main Column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-md">
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:p-6">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-11/12" />
              <Skeleton className="mt-2 h-4 w-4/5" />
              <div className="mt-6 space-y-3 border-t border-border/70 pt-6">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-10/12" />
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8">
              <Skeleton className="h-6 w-44" />
              <div className="mt-5 flex items-center gap-3.5">
                <Skeleton className="size-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3.5 w-48" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sticky Join Card Skeleton */}
          <div className="space-y-5 lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-md">
              <Skeleton className="h-11 w-full rounded-none" />
              <div className="space-y-4 p-6">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>

            <Skeleton className="h-48 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
