import { useEffect } from "react";
import { useOrders } from "../context/OrdersContext";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { formatCurrency, formatDate } from "./formatters";
import { StatusBadge } from "./StatusBadge";
import {
  OrdersListHeaderSkeleton,
  OrdersListSkeleton,
} from "./OrdersListSkeleton";
import { Pagination } from "./Pagination";

export function OrdersList() {
  const { state, loadOrders, openOrder, goToPage } = useOrders();
  const { orders, page, totalPages, total, status, error } = state.list;

  useEffect(() => {
    void loadOrders(page);
  }, []);

  const isLoading = status === "loading" || status === "idle";
  const isEmpty = status === "success" && orders.length === 0;

  return (
    <section aria-labelledby="orders-heading">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id="orders-heading" className="text-xl font-semibold text-slate-900">
            Orders
          </h2>
          {isLoading && <OrdersListHeaderSkeleton />}
          {status === "success" && (
            <p className="mt-1 text-sm text-slate-600">{total} orders total</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void loadOrders(page)}
          disabled={isLoading}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {isLoading && <OrdersListSkeleton />}

      {status === "error" && error && (
        <ErrorState message={error} onRetry={() => void loadOrders(page)} />
      )}

      {isEmpty && (
        <EmptyState
          title="No orders found"
          description="There are no orders on this page."
        />
      )}

      {status === "success" && orders.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {orders.map((order) => (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => void openOrder(order.id)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{order.id}</p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <StatusBadge status={order.status} />
                    <span className="w-24 text-right text-sm font-medium text-slate-900">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={goToPage}
            disabled={isLoading}
          />
        </div>
      )}
    </section>
  );
}
