import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Loader2, PackageSearch, Truck, CheckCheck, XCircle } from "lucide-react";
import { orderApi } from "../lib/api/order";
import type { Order } from "../types/api";

const TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "To Ship", icon: PackageSearch },
  { id: "confirmed", label: "Processing", icon: Truck },
  { id: "delivered", label: "Completed", icon: CheckCheck },
  { id: "cancelled", label: "Cancelled", icon: XCircle },
];

const TAB_ALIAS: Record<string, string> = {
  processing: "pending",
  "to-ship": "pending",
  shipped: "confirmed",
  "on-the-way": "confirmed",
  completed: "delivered",
};

const STATUS_COPY: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const normalizeTab = (value?: string | null) => {
  if (!value) return null;
  const lowered = value.toLowerCase();
  return TAB_ALIAS[lowered] || lowered;
};

export default function UserOrdersPage() {
  const [selectedTab, setSelectedTab] = useState<string>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const statusParam = selectedTab === "all" ? undefined : selectedTab;
      const { data } = await orderApi.getOrders({ status: statusParam });
      setOrders(data);
    } catch (fetchError) {
      console.error(fetchError);
      setOrders([]);
      setError("Unable to load orders right now.");
    } finally {
      setLoading(false);
    }
  }, [selectedTab]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const state = location.state as { tab?: string } | null;
    if (!state?.tab) return;
    const normalized = normalizeTab(state.tab);
    if (normalized && normalized !== selectedTab) {
      setSelectedTab(normalized);
    }
  }, [location.state, selectedTab]);

  const groupedOrders = useMemo(() => {
    return orders.reduce<Record<string, Order[]>>((acc, order) => {
      const status = order.status ?? "unknown";
      if (!acc[status]) acc[status] = [];
      acc[status].push(order);
      return acc;
    }, {});
  }, [orders]);

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">Track every purchase</p>
        <h1 className="text-3xl font-semibold">Your Orders</h1>
      </header>

      <div className="flex flex-wrap gap-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                selectedTab === tab.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {Icon && <Icon className="h-4 w-4" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading orders...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-700">
          <p className="font-semibold">{error}</p>
          <button
            type="button"
            onClick={fetchOrders}
            className="mt-4 rounded-full border border-rose-200 px-4 py-1 text-sm font-semibold text-rose-700 hover:bg-white"
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 p-8 text-center text-muted-foreground">
          No orders in this tab yet. Start shopping!
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedOrders).map(([status, group]) => (
            <div key={status} className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {STATUS_COPY[status] ?? status}
                </p>
              </div>

              <div className="space-y-4">
                {group.map((order) => (
                  <article
                    key={order._id}
                    className="rounded-2xl border bg-card p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Order ID</p>
                        <p className="text-lg font-semibold">{order.orderCode}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Placed</p>
                        <p className="font-medium">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "--"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-lg font-semibold">
                          ${(order.total ?? 0).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Payment</p>
                        <p className="font-medium uppercase">
                          {order.paymentMethod ?? "cod"}
                        </p>
                      </div>
                      <span className="rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
                        {order.status}
                      </span>
                    </div>
                    <dl className="mt-4 grid gap-3 rounded-2xl bg-muted/50 p-4 text-sm">
                      <div className="flex items-center justify-between">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="font-semibold">${(order.subTotal ?? 0).toFixed(2)}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-muted-foreground">Discount</dt>
                        <dd className="font-semibold">-${(order.discount ?? 0).toFixed(2)}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-muted-foreground">VAT</dt>
                        <dd className="font-semibold">${(order.vat ?? 0).toFixed(2)}</dd>
                      </div>
                      <div className="flex items-center justify-between border-t pt-2 text-base">
                        <dt>Total Paid</dt>
                        <dd className="font-bold">${(order.total ?? 0).toFixed(2)}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
