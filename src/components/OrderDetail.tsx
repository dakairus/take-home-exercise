import type { ReactNode } from "react";
import { useOrders } from "../context/OrdersContext";
import { ErrorState } from "./ErrorState";
import { formatCurrency, formatDate } from "./formatters";
import { StatusBadge } from "./StatusBadge";
import { OrderDetailSkeleton } from "./OrderDetailSkeleton";

interface DetailRowProps {
  label: string;
  children: ReactNode;
}

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-900">{children}</dd>
    </div>
  );
}

export function OrderDetail() {
  const { state, openOrder, backToList } = useOrders();
  const { order, customer, customerError, status, error } = state.detail;
  const orderId = state.selectedOrderId;

  if (status === "loading") {
    return <OrderDetailSkeleton />;
  }

  if (status === "error" && error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          if (orderId) void openOrder(orderId);
        }}
      />
    );
  }

  if (!order) {
    return (
      <ErrorState
        message="Order data is unavailable."
        onRetry={() => {
          if (orderId) void openOrder(orderId);
        }}
      />
    );
  }

  return (
    <section aria-labelledby="order-detail-heading">
      <button
        type="button"
        onClick={backToList}
        className="mb-6 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        ← Back to orders
      </button>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="order-detail-heading" className="text-xl font-semibold text-slate-900">
              Order {order.id}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {order.isStale && (
          <div
            className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
            role="status"
          >
            Some order fields may be out of date. Total is temporarily unavailable.
          </div>
        )}

        <dl>
          <DetailRow label="Order ID">{order.id}</DetailRow>
          <DetailRow label="Status">
            <span className="capitalize">{order.status}</span>
          </DetailRow>
          <DetailRow label="Total">{formatCurrency(order.total)}</DetailRow>
          <DetailRow label="Created">{formatDate(order.createdAt)}</DetailRow>
          <DetailRow label="Customer">
            {customer ? (
              <span>
                {customer.name}
                {customer.email && (
                  <span className="block text-slate-500">{customer.email}</span>
                )}
              </span>
            ) : customerError ? (
              <span className="text-amber-700">
                Customer name unavailable —{" "}
                <button
                  type="button"
                  onClick={() => {
                    if (orderId) void openOrder(orderId);
                  }}
                  className="font-medium underline hover:no-underline"
                >
                  retry
                </button>
              </span>
            ) : (
              <span className="text-slate-500">No customer linked</span>
            )}
          </DetailRow>
        </dl>
      </div>
    </section>
  );
}
