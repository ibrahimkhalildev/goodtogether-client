import { Skeleton } from "@/components/ui/skeleton";

export function EventCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="mt-2 h-5 w-3/5" />
        <Skeleton className="mt-3 h-3.5 w-full" />
        <Skeleton className="mt-1.5 h-3.5 w-5/6" />
        <div className="mt-4 space-y-2 border-t border-border/70 pt-3.5">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/5" />
        </div>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function UpcomingEventsSkeleton() {
  return (
    <div aria-label="Loading upcoming events" className="w-full pb-16">
      <div className="w-full bg-brand-deep pt-10 pb-24 sm:pt-12 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-44 rounded-full bg-white/15" />
          <Skeleton className="mt-4 h-10 w-96 max-w-full bg-white/15" />
          <Skeleton className="mt-3 h-4 w-[480px] max-w-full bg-white/12" />
        </div>
      </div>

      <div className="mx-auto -mt-14 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-md">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <Skeleton className="h-11 rounded-xl lg:col-span-5" />
            <Skeleton className="h-11 rounded-xl lg:col-span-4" />
            <Skeleton className="h-11 rounded-xl lg:col-span-3" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <EventCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
