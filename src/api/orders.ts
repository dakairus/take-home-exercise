import { fetchJson } from "./client";
import {
  normalizeCustomer,
  normalizeOrderDetail,
  normalizeOrdersPageResponse,
} from "./normalize";
import type {
  Customer,
  OrderDetail,
  OrderWithCustomer,
  OrdersPage,
  RawCustomer,
  RawOrder,
} from "../types/api";

const BASE = "/api";

export async function getOrders(page = 1, limit = 10): Promise<OrdersPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const raw = await fetchJson(`${BASE}/orders?${params}`);
  return normalizeOrdersPageResponse(raw);
}

export async function getOrder(id: string): Promise<OrderDetail> {
  const raw = await fetchJson<RawOrder>(`${BASE}/orders/${id}`);
  return normalizeOrderDetail(raw);
}

export async function getCustomer(id: string): Promise<Customer> {
  const raw = await fetchJson<RawCustomer>(`${BASE}/customers/${id}`);
  return normalizeCustomer(raw);
}

export async function getOrderWithCustomer(
  orderId: string,
): Promise<OrderWithCustomer> {
  const order = await getOrder(orderId);

  if (!order.customerId) {
    return { order, customer: null };
  }

  try {
    const customer = await getCustomer(order.customerId);
    return { order, customer };
  } catch {
    return { order, customer: null, customerError: true };
  }
}
