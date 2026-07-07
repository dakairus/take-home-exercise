import type {
  Customer,
  OrderDetail,
  OrderSummary,
  OrdersPage,
  OrdersPageResponseLegacy,
  OrdersPageResponseV1,
  RawCustomer,
  RawOrder,
} from "../types/api";

function isModernPageResponse(raw: unknown): raw is OrdersPageResponseV1 {
  return (
    typeof raw === "object" &&
    raw !== null &&
    Array.isArray((raw as OrdersPageResponseV1).data)
  );
}

function isLegacyPageResponse(raw: unknown): raw is OrdersPageResponseLegacy {
  return (
    typeof raw === "object" &&
    raw !== null &&
    Array.isArray((raw as OrdersPageResponseLegacy).items)
  );
}

export function normalizeOrdersPageResponse(raw: unknown): OrdersPage {
  if (!isModernPageResponse(raw) && !isLegacyPageResponse(raw)) {
    return emptyPage();
  }

  if (isModernPageResponse(raw)) {
    return {
      orders: raw.data.map(normalizeOrderSummary),
      page: toNumber(raw.page, 1),
      perPage: toNumber(raw.perPage, 10),
      total: toNumber(raw.total, 0),
      totalPages: toNumber(raw.totalPages, 1),
    };
  }

  const meta = raw.meta ?? {};
  return {
    orders: raw.items.map(normalizeOrderSummary),
    page: toNumber(meta.currentPage, 1),
    perPage: toNumber(meta.pageSize, 10),
    total: toNumber(meta.totalItems, 0),
    totalPages: toNumber(meta.totalPages, 1),
  };
}

export function normalizeOrderSummary(order: RawOrder | null | undefined): OrderSummary {
  if (!order || typeof order !== "object") {
    return {
      id: "unknown",
      customerId: null,
      status: "unknown",
      total: null,
      createdAt: null,
    };
  }

  return {
    id: String(order.id ?? "unknown"),
    customerId: order.customerId ?? null,
    status: order.status ?? "unknown",
    total: typeof order.total === "number" ? order.total : null,
    createdAt: order.createdAt ?? null,
  };
}

export function normalizeOrderDetail(order: RawOrder | null | undefined): OrderDetail {
  const summary = normalizeOrderSummary(order);
  return {
    ...summary,
    isStale: typeof order?.total !== "number",
  };
}

export function normalizeCustomer(raw: RawCustomer | null | undefined): Customer {
  if (!raw || typeof raw !== "object") {
    return {
      id: "unknown",
      name: "Unknown customer",
      email: null,
    };
  }

  const name =
    raw.name ||
    [raw.firstName, raw.lastName].filter(Boolean).join(" ") ||
    "Unknown customer";

  return {
    id: String(raw.id ?? "unknown"),
    name,
    email: raw.email ?? null,
  };
}

function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function emptyPage(): OrdersPage {
  return {
    orders: [],
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 1,
  };
}
