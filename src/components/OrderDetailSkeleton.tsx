import { Skeleton } from "./Skeleton";

function DetailRowSkeleton() {
  return (
    <div className="flex flex-col gap-2 border-b border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-32 sm:w-40" />
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <section role="status" aria-label="Loading order details">
      <Skeleton className="mb-6 h-4 w-28" />

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>

        <div>
          {Array.from({ length: 5 }, (_, index) => (
            <DetailRowSkeleton key={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
