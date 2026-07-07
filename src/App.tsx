import { OrderDetail } from "./components/OrderDetail";
import { OrdersList } from "./components/OrdersList";
import { OrdersProvider, useOrders } from "./context/OrdersContext";

function Dashboard() {
  const { state } = useOrders();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Orders Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse orders and view details. The API may be slow or fail — retries
            are built in.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {state.view === "list" ? <OrdersList /> : <OrderDetail />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <OrdersProvider>
      <Dashboard />
    </OrdersProvider>
  );
}
