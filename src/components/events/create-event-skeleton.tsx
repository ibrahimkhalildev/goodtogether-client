import { Skeleton } from "@/components/ui/skeleton";

export function CreateEventSkeleton() {
  return (
    <div aria-label="Loading create event studio" className="w-full">
      {/* Top Banner Skeleton */}
      <div className="w-full bg-brand-deep pt-8 pb-24 sm:pt-10 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-7 w-44 rounded-full bg-white/15" />
          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3">
              <Skeleton className="h-10 w-80 max-w-full bg-white/15" />
              <Skeleton className="h-4 w-96 max-w-full bg-white/12" />
            </div>
            <Skeleton className="h-16 w-64 rounded-2xl bg-white/12" />
          </div>
        </div>
      </div>

      {/* Overlapping 2-Column Studio Skeleton */}
      <div className="mx-auto -mt-14 max-w-7xl px-4 pb-16 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              ))}
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card">
              <Skeleton className="h-10 w-full rounded-none" />
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
            <Skeleton className="h-52 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
