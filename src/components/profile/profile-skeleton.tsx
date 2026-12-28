import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSkeleton() {
  return (
    <div
      aria-label="Loading profile"
      className="w-full bg-[#f4f9f6] pb-16 dark:bg-background"
    >
      {/* Top Deep Forest-Teal Banner Skeleton */}
      <div className="w-full bg-brand-deep pt-10 pb-24 sm:pt-12 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-36 rounded-full bg-white/15" />
          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3">
              <Skeleton className="h-10 w-80 max-w-full bg-white/15" />
              <Skeleton className="h-4 w-[460px] max-w-full bg-white/12" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-11 w-36 rounded-xl bg-white/15" />
              <Skeleton className="h-11 w-28 rounded-xl bg-white/12" />
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping 2-Column Profile Studio Skeleton */}
      <div className="relative z-20 mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Identity Card + Completeness */}
          <div className="space-y-5 lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-md">
              <Skeleton className="h-24 w-full rounded-none" />
              <div className="px-6 pb-6">
                <Skeleton className="-mt-10 size-20 rounded-full ring-4 ring-card" />
                <Skeleton className="mt-4 h-6 w-44" />
                <Skeleton className="mt-2 h-3.5 w-52" />
                <Skeleton className="mt-4 h-12 w-full rounded-xl" />
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <Skeleton className="h-16 rounded-2xl" />
                  <Skeleton className="h-16 rounded-2xl" />
                  <Skeleton className="h-16 rounded-2xl" />
                </div>
                <Skeleton className="mt-5 h-10 w-full rounded-xl" />
              </div>
            </div>

            <Skeleton className="h-48 w-full rounded-3xl" />
          </div>

          {/* Right Column: Edit Form + Activity Summary */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8">
              <div className="space-y-6">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-11 w-full rounded-xl" />
                  </div>
                ))}
                <Skeleton className="h-28 w-full rounded-xl" />
                <div className="flex justify-end">
                  <Skeleton className="h-12 w-48 rounded-xl" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 rounded-3xl border border-border/80 bg-card p-6 sm:p-8 md:grid-cols-2">
              <Skeleton className="h-36 w-full rounded-2xl" />
              <Skeleton className="h-36 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
