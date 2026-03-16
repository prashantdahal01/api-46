import React from "react";
import { toast } from "react-hot-toast";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/cart.context";
import { useNavigate } from "react-router-dom";
import type { CartItem as ApiCartItem } from "../types/api";

const getProductId = (item: ApiCartItem) => (typeof item.product === "string" ? item.product : item.product?._id ?? "");

const UserCartPage: React.FC = () => {
  const { items, displayItems, loading, increment, decrement, remove } = useCart();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    setSelectedIds(items.map((item) => item._id));
  }, [items]);

  const toggleSelection = (cartId: string) => {
    setSelectedIds((prev) => (prev.includes(cartId) ? prev.filter((id) => id !== cartId) : [...prev, cartId]));
  };

  const handleIncrement = async (productId: string, name: string) => {
    try {
      await increment(productId);
      toast.success(`${name} quantity increased`);
    } catch (error) {
      console.error("Increase failed", error);
      toast.error("Unable to update cart");
    }
  };

  const handleDecrement = async (productId: string, name: string) => {
    try {
      await decrement(productId);
      toast.success(`${name} quantity updated`);
    } catch (error) {
      console.error("Decrease failed", error);
      toast.error("Unable to update cart");
    }
  };

  const handleRemove = async (productId: string, name: string) => {
    try {
      await remove(productId);
      toast.success(`${name} removed from cart`);
    } catch (error) {
      console.error("Remove failed", error);
      toast.error("Unable to remove item");
    }
  };

  const handleCheckout = () => {
    if (!selectedIds.length) {
      toast.error("Select at least one item to checkout");
      return;
    }
    navigate("/user/payment", { state: { cartIds: selectedIds } });
  };

  const selectedItems = items.filter((item) => selectedIds.includes(item._id));
  const subtotal = selectedItems.reduce((sum, item) => sum + (item.subTotal ?? item.unitPrice * item.quantity), 0);
  const delivery = selectedItems.reduce((sum, item) => sum + (item.deliveryCharge ?? 0), 0);
  const total = selectedItems.reduce((sum, item) => sum + (item.total ?? item.unitPrice * item.quantity), 0);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">Cart</p>
          <h2 className="text-2xl font-semibold text-slate-900">Review your items</h2>
          <p className="text-sm text-slate-500">Adjust quantities, remove products, or proceed to checkout.</p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedIds(items.map((item) => item._id))}
          className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-emerald-200 hover:text-emerald-600"
        >
          Select all
        </button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {loading ? (
            <p className="rounded-2xl border border-slate-100 px-4 py-6 text-center text-sm text-slate-500">Loading cart...</p>
          ) : items.length ? (
            items.map((item) => {
              const productId = getProductId(item);
              const display = displayItems.find((entry) => entry.cartId === item._id);
              const name = display?.name ?? "Product";
              return (
                <article key={item._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 shadow-sm sm:flex-row sm:items-center">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item._id)}
                      onChange={() => toggleSelection(item._id)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <img
                      src={display?.image}
                      alt={name}
                      className="h-20 w-20 rounded-2xl object-cover"
                    />
                  </label>
                  <div className="flex-1 space-y-1">
                    <p className="text-base font-semibold text-slate-900">{name}</p>
                    <p className="text-sm text-slate-500">Rs. {item.unitPrice.toLocaleString()} per unit</p>
                    <p className="text-xs text-slate-400">Subtotal: Rs. {(item.unitPrice * item.quantity).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-center gap-3 sm:flex-row">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 p-1">
                      <button
                        type="button"
                        onClick={() => handleDecrement(productId, name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-slate-600 hover:bg-slate-100"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleIncrement(productId, name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-slate-600 hover:bg-slate-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(productId, name)}
                      className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
              Your cart is empty. Head to the products page to start shopping.
            </p>
          )}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Order summary</h3>
          <p className="text-sm text-slate-500">{selectedIds.length} item(s) selected</p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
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
            onClick={handleCheckout}
            disabled={!selectedIds.length}
            className="mt-4 w-full rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200"
          >
            Proceed to payment
          </button>
          <button
            type="button"
            onClick={() => navigate("/user/products")}
            className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-emerald-200 hover:text-emerald-600"
          >
            Continue shopping
          </button>
        </aside>
      </div>
    </section>
  );
};

export default UserCartPage;
