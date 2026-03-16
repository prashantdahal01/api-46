import React from "react";
import { Trash2 } from "lucide-react";
import type { DashboardProduct } from "./ProductShowcase";

export interface CartItem extends DashboardProduct {
  quantity: number;
  cartId?: string;
}

interface CartPanelProps {
  items: CartItem[];
  onRemove: (id: string) => void;
  loading?: boolean;
}

const CartPanel: React.FC<CartPanelProps> = ({ items, onRemove, loading }) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal > 0 ? 150 : 0;
  const total = subtotal + delivery;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Quick cart</h2>
      <p className="text-sm text-slate-500">Recently added items</p>
      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="rounded-2xl border border-slate-100 px-4 py-6 text-center text-sm text-slate-500">
            Loading your cart...
          </p>
        ) : items.length ? (
          items.map((item) => (
            <article key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
              <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  Qty {item.quantity} · Rs. {(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
            Add products to see them here.
          </p>
        )}
      </div>

      <div className="mt-6 space-y-2 text-sm text-slate-600">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span>Rs. {subtotal.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Delivery</span>
          <span>Rs. {delivery.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-base font-semibold text-slate-900">
          <span>Total</span>
          <span>Rs. {total.toLocaleString()}</span>
        </div>
      </div>

      <button
        type="button"
        disabled={!items.length || loading}
        className="mt-4 w-full rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
      >
        Proceed to checkout
      </button>
    </section>
  );
};

export default CartPanel;
