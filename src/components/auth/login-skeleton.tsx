import { Skeleton } from "@/components/ui/skeleton";

export function LoginFormSkeleton() {
  return (
    <div
      aria-label="Loading login form"
      className="flex h-full flex-col justify-center rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_55px_-16px_rgba(10,61,49,0.12)] sm:p-8 lg:p-10"
    >
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="space-y-3">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="mx-auto h-4 w-52" />
      </div>
    </div>
  );
}
