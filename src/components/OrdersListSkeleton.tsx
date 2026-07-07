import { Skeleton } from "./Skeleton";

function OrderRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-4">
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-3 w-36" />
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-4 w-20" />
      </div>
    </li>
  );
}

interface OrdersListSkeletonProps {
  rows?: number;
}

export function OrdersListSkeleton({ rows = 10 }: OrdersListSkeletonProps) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading orders">
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {Array.from({ length: rows }, (_, index) => (
          <OrderRowSkeleton key={index} />
        ))}
      </ul>

      <div
        className="flex items-center justify-between border-t border-slate-200 pt-4"
        aria-hidden="true"
      >
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

export function OrdersListHeaderSkeleton() {
  return <Skeleton className="mt-1 h-4 w-28" aria-hidden="true" />;
}
