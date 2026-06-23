import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Radio } from "lucide-react";
import { useCart } from "../context/cart.context";
import { cartApi } from "../lib/api/cart";
import type { EsewaInitPayload } from "../lib/api/cart";
import type { Order } from "../types/api";
import EsewaPaymentForm from "../components/payment/EsewaPaymentForm";

type PaymentMethod = "cod" | "esewa" | "khalti";

const PAYMENT_OPTIONS: Array<{ label: string; method: PaymentMethod; description: string; disabled?: boolean }> = [
  { label: "Cash on Delivery", method: "cod", description: "Pay when the package arrives" },
  { label: "eSewa", method: "esewa", description: "Instant wallet payment" },
  {
    label: "Khalti (coming soon)",
    method: "khalti",
    description: "Please use eSewa while we finish this gateway",
    disabled: true,
  },
];

const UserPaymentPage: React.FC = () => {
  const { items, loading, refreshCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const initialSelection = React.useMemo(() => {
    const state = location.state as { cartIds?: string[] } | null;
    return state?.cartIds ?? [];
  }, [location.state]);

  const [selectedIds, setSelectedIds] = React.useState<string[]>(initialSelection);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = React.useState(false);
  const [esewaSession, setEsewaSession] = React.useState<{ payload: EsewaInitPayload; order: Order } | null>(null);

  React.useEffect(() => {
    if (!initialSelection.length && items.length) {
      setSelectedIds(items.map((item) => item._id));
    }
  }, [initialSelection.length, items]);

  const selectedItems = items.filter((item) => selectedIds.includes(item._id));
  const subtotal = selectedItems.reduce((sum, item) => sum + (item.subTotal ?? item.unitPrice * item.quantity), 0);
  const delivery = selectedItems.reduce((sum, item) => sum + (item.deliveryCharge ?? 0), 0);
  const total = selectedItems.reduce((sum, item) => sum + (item.total ?? item.unitPrice * item.quantity), 0);

  const handlePay = async () => {
    if (!selectedIds.length) {
      toast.error("Select cart items to pay for");
      return;
    }
    if (paymentMethod === "khalti") {
      toast.error("Khalti integration is coming soon. Choose eSewa or Cash on Delivery.");
      return;
    }
    try {
      setSubmitting(true);
      const response = await cartApi.placeOrder({ cartIds: selectedIds, paymentMethod });
      const { order, esewa } = response.data;
      toast.success(`Order ${order.orderCode} created successfully.`);
      await refreshCart();
      setSelectedIds([]);
      if (paymentMethod === "esewa") {
        if (!esewa) {
          throw new Error("Missing eSewa payload from server");
        }
        setEsewaSession({ payload: esewa, order });
        return;
      }
      navigate("/user/orders", { state: { tab: "pending" }, replace: true });
    } catch (error) {
      console.error("Payment failed", error);
      toast.error("Unable to process payment");
    } finally {
      setSubmitting(false);
    }
  };

  if (esewaSession) {
    return <EsewaPaymentForm payload={esewaSession.payload} order={esewaSession.order} />;
  }

  if (!loading && !items.length) {
    return (
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">No items to pay for</h2>
        <p className="text-sm text-slate-500">Add products to your cart before continuing to payment.</p>
        <button
          type="button"
          onClick={() => navigate("/user/products")}
          className="w-fit rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-emerald-200 hover:text-emerald-600"
        >
          Browse products
        </button>
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">Checkout</p>
          <h2 className="text-2xl font-semibold text-slate-900">Select payment method</h2>
          <p className="text-sm text-slate-500">We keep your payment information secure.</p>
        </header>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Cart items</h3>
          <ul className="mt-4 space-y-3">
            {selectedItems.map((item) => (
              <li key={item._id} className="flex items-center justify-between text-sm text-slate-600">
                <span>{typeof item.product === "string" ? item.product : item.product?.name ?? "Product"}</span>
                <span>Qty {item.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          {PAYMENT_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.method}
              onClick={() => !option.disabled && setPaymentMethod(option.method)}
              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${
                paymentMethod === option.method
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-200 hover:border-emerald-200"
              } ${option.disabled ? "cursor-not-allowed opacity-60" : ""}`}
              aria-disabled={option.disabled}
            >
              <div>
                <p className="font-semibold text-slate-900">{option.label}</p>
                <p className="text-xs text-slate-500">{option.description}</p>
              </div>
              <Radio
                size={18}
                className={paymentMethod === option.method ? "text-emerald-600" : "text-slate-300"}
              />
            </button>
          ))}
        </div>
      </div>

      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Payment summary</h3>
        <p className="text-sm text-slate-500">Method: {paymentMethod.toUpperCase()}</p>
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
          onClick={handlePay}
          disabled={!selectedIds.length || submitting}
          className="mt-4 w-full rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200"
        >
          {submitting ? "Processing..." : "Pay now"}
        </button>
        <button
          type="button"
          onClick={() => navigate("/user/cart")}
          className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-emerald-200 hover:text-emerald-600"
        >
          Back to cart
        </button>
      </aside>
    </section>
  );

};

export default UserPaymentPage;
