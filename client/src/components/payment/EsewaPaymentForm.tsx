import React from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import type { EsewaInitPayload } from "../../lib/api/cart";
import type { Order } from "../../types/api";

interface EsewaPaymentFormProps {
  payload: EsewaInitPayload;
  order: Order;
}

const EsewaPaymentForm: React.FC<EsewaPaymentFormProps> = ({ payload, order }) => {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = React.useCallback(() => {
    if (submitted || !formRef.current) return;
    setSubmitted(true);
    formRef.current.submit();
  }, [submitted]);

  React.useEffect(() => {
    const timer = setTimeout(handleSubmit, 400);
    return () => clearTimeout(timer);
  }, [handleSubmit]);

  const formatCurrency = (value?: number) => {
    if (typeof value !== "number") return "--";
    return `Rs. ${value.toLocaleString()}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 px-4">
      <div className="w-full max-w-lg rounded-3xl border border-emerald-100 bg-white/95 p-8 shadow-2xl">
        <div className="flex items-center gap-3 text-emerald-600">
          <ShieldCheck className="h-6 w-6" />
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Secure checkout</p>
            <h3 className="text-xl font-semibold text-slate-900">Redirecting to eSewa</h3>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-500">
          We created order <span className="font-semibold text-slate-900">{order.orderCode}</span>. You will be redirected to eSewa to
          complete this payment securely.
        </p>

        <dl className="mt-6 grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <dt>Amount</dt>
            <dd className="font-semibold text-slate-900">{formatCurrency(order.total - (order.vat || 0))}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>VAT</dt>
            <dd>{formatCurrency(order.vat)}</dd>
          </div>
          <div className="flex items-center justify-between text-base font-semibold text-slate-900">
            <dt>Total payable</dt>
            <dd>{formatCurrency(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex items-center gap-3 text-sm text-slate-500">
          <Loader2 className={`h-4 w-4 ${submitted ? "text-emerald-600" : "animate-spin text-slate-400"}`} />
          {submitted ? "Opening eSewa in a new tab..." : "Preparing secure payment session..."}
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          className="mt-6 w-full rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
        >
          Continue to eSewa
        </button>

        <form ref={formRef} action={payload.gatewayUrl} method="POST" className="hidden">
          {Object.entries(payload.params).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
        </form>

        <p className="mt-3 text-xs text-slate-400">
          Having trouble? Ensure pop-ups are enabled or click the button again to retry.
        </p>
      </div>
    </div>
  );
};

export default EsewaPaymentForm;
