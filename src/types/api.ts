export interface OrderSummary {
  id: string;
  customerId: string | null;
  status: string;
  total: number | null;
  createdAt: string | null;
}

export interface OrderDetail extends OrderSummary {
  isStale: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
}

export interface OrdersPage {
  orders: OrderSummary[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface OrderWithCustomer {
  order: OrderDetail;
  customer: Customer | null;
  customerError?: boolean;
}

export interface RawOrder {
  id?: string;
  customerId?: string;
  status?: string;
  total?: number;
  createdAt?: string;
}

export interface RawCustomer {
  id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface OrdersPageResponseV1 {
  data: RawOrder[];
  page?: number | string;
  perPage?: number | string;
  total?: number | string;
  totalPages?: number | string;
}

export interface OrdersPageResponseLegacy {
  items: RawOrder[];
  meta?: {
    currentPage?: number | string;
    pageSize?: number | string;
    totalItems?: number | string;
    totalPages?: number | string;
  };
}

export interface ApiErrorBody {
  error?: string;
  message?: string;
}
