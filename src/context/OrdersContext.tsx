import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { getOrderWithCustomer, getOrders } from "../api/orders";
import { ApiError } from "../api/client";
import type {
  AppState,
  OrdersAction,
  OrdersContextValue,
} from "../types/state";

const OrdersContext = createContext<OrdersContextValue | null>(null);

const initialState: AppState = {
  view: "list",
  selectedOrderId: null,
  list: {
    orders: [],
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 1,
    status: "idle",
    error: null,
  },
  detail: {
    order: null,
    customer: null,
    customerError: false,
    status: "idle",
    error: null,
  },
};

function ordersReducer(state: AppState, action: OrdersAction): AppState {
  switch (action.type) {
    case "LIST_LOADING":
      return {
        ...state,
        list: { ...state.list, status: "loading", error: null },
      };
    case "LIST_SUCCESS":
      return {
        ...state,
        list: {
          ...action.payload,
          status: "success",
          error: null,
        },
      };
    case "LIST_ERROR":
      return {
        ...state,
        list: { ...state.list, status: "error", error: action.payload },
      };
    case "DETAIL_OPEN":
      return {
        ...state,
        view: "detail",
        selectedOrderId: action.payload,
        detail: {
          order: null,
          customer: null,
          customerError: false,
          status: "loading",
          error: null,
        },
      };
    case "DETAIL_SUCCESS":
      return {
        ...state,
        detail: {
          ...action.payload,
          customerError: action.payload.customerError ?? false,
          status: "success",
          error: null,
        },
      };
    case "DETAIL_ERROR":
      return {
        ...state,
        detail: { ...state.detail, status: "error", error: action.payload },
      };
    case "BACK_TO_LIST":
      return {
        ...state,
        view: "list",
        selectedOrderId: null,
        detail: initialState.detail,
      };
    default:
      return state;
  }
}

function formatError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

interface OrdersProviderProps {
  children: ReactNode;
}

export function OrdersProvider({ children }: OrdersProviderProps) {
  const [state, dispatch] = useReducer(ordersReducer, initialState);

  const loadOrders = useCallback(
    async (page = state.list.page) => {
      dispatch({ type: "LIST_LOADING" });
      try {
        const data = await getOrders(page, state.list.perPage);
        dispatch({ type: "LIST_SUCCESS", payload: { ...data, page } });
      } catch (error) {
        dispatch({ type: "LIST_ERROR", payload: formatError(error) });
      }
    },
    [state.list.page, state.list.perPage],
  );

  const openOrder = useCallback(async (orderId: string) => {
    dispatch({ type: "DETAIL_OPEN", payload: orderId });
    try {
      const result = await getOrderWithCustomer(orderId);
      dispatch({ type: "DETAIL_SUCCESS", payload: result });
    } catch (error) {
      dispatch({ type: "DETAIL_ERROR", payload: formatError(error) });
    }
  }, []);

  const goToPage = useCallback(
    (page: number) => {
      if (page < 1 || page > state.list.totalPages) return;
      loadOrders(page);
    },
    [loadOrders, state.list.totalPages],
  );

  const backToList = useCallback(() => {
    dispatch({ type: "BACK_TO_LIST" });
  }, []);

  const value = useMemo<OrdersContextValue>(
    () => ({
      state,
      loadOrders,
      openOrder,
      goToPage,
      backToList,
    }),
    [state, loadOrders, openOrder, goToPage, backToList],
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders must be used within OrdersProvider");
  }
  return context;
}
