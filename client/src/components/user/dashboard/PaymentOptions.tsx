import React from "react";
import { DollarSign, Smartphone, Wallet } from "lucide-react";

interface PaymentOptionsProps {
  onSelect: (method: string) => void;
}

const PAYMENTS = [
  {
    label: "Cash on Delivery",
    description: "Pay when the parcel arrives",
    accent: "bg-emerald-500/10 text-emerald-600",
    icon: DollarSign,
    method: "cod",
  },
  {
    label: "eSewa",
    description: "Instant digital wallet payment",
    accent: "bg-sky-500/10 text-sky-600",
    icon: Smartphone,
    method: "esewa",
  },
  {
    label: "Khalti",
    description: "Earn cashback on every order",
    accent: "bg-indigo-500/10 text-indigo-600",
    icon: Wallet,
    method: "khalti",
  },
];

const PaymentOptions: React.FC<PaymentOptionsProps> = ({ onSelect }) => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Payment preferences</h2>
      <p className="text-sm text-slate-500">Choose your go-to checkout option</p>
      <div className="mt-4 space-y-3">
        {PAYMENTS.map((payment) => (
          <button
            key={payment.method}
            type="button"
            onClick={() => onSelect(payment.method)}
            className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 px-4 py-3 text-left text-sm transition hover:border-emerald-200 hover:bg-emerald-50/40"
          >
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${payment.accent}`}>
              <payment.icon size={18} />
            </span>
            <div>
              <p className="font-semibold text-slate-900">{payment.label}</p>
              <p className="text-xs text-slate-500">{payment.description}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default PaymentOptions;
