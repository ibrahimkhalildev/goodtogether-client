import { EventCardSkeleton } from "@/components/events/upcoming-events-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function JoinedEventsSkeleton() {
  return (
    <div
      aria-label="Loading joined events"
      className="w-full bg-[#f4f9f6] pb-16 dark:bg-background"
    >
      <div className="w-full bg-brand-deep pt-10 pb-24 sm:pt-12 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-40 rounded-full bg-white/15" />
          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3">
              <Skeleton className="h-10 w-72 max-w-full bg-white/15" />
              <Skeleton className="h-4 w-96 max-w-full bg-white/12" />
            </div>
            <Skeleton className="h-11 w-48 rounded-xl bg-white/15" />
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-md">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-14 w-36 rounded-2xl" />
              <Skeleton className="h-14 w-36 rounded-2xl" />
              <Skeleton className="h-14 w-40 rounded-2xl" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl lg:w-80" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <EventCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
