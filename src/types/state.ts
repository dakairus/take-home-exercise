import type { Customer, OrderDetail, OrderSummary, OrdersPage } from "./api";

export type AsyncStatus = "idle" | "loading" | "success" | "error";
export type View = "list" | "detail";

export interface ListState extends OrdersPage {
  status: AsyncStatus;
  error: string | null;
}

export interface DetailState {
  order: OrderDetail | null;
  customer: Customer | null;
  customerError: boolean;
  status: AsyncStatus;
  error: string | null;
}

export interface AppState {
  view: View;
  selectedOrderId: string | null;
  list: ListState;
  detail: DetailState;
}

export type OrdersAction =
  | { type: "LIST_LOADING" }
  | { type: "LIST_SUCCESS"; payload: OrdersPage & { page: number } }
  | { type: "LIST_ERROR"; payload: string }
  | { type: "DETAIL_OPEN"; payload: string }
  | {
      type: "DETAIL_SUCCESS";
      payload: {
        order: OrderDetail;
        customer: Customer | null;
        customerError?: boolean;
      };
    }
  | { type: "DETAIL_ERROR"; payload: string }
  | { type: "BACK_TO_LIST" };

export interface OrdersContextValue {
  state: AppState;
  loadOrders: (page?: number) => Promise<void>;
  openOrder: (orderId: string) => Promise<void>;
  goToPage: (page: number) => void;
  backToList: () => void;
}

export type { OrderSummary };
