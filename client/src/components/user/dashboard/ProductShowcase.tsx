import React from "react";
import { Star } from "lucide-react";

export interface DashboardProduct {
  id: string;
  name: string;
  price: number;
  status: "in-stock" | "low-stock" | "preorder";
  rating: number;
  image: string;
  tags: string[];
  category?: string;
}

interface ProductShowcaseProps {
  products: DashboardProduct[];
  onAddToCart: (product: DashboardProduct) => void;
  onBuyNow: (product: DashboardProduct, paymentMethod: string) => void;
  isLoading?: boolean;
  onViewCatalog?: () => void;
}

const statusStyles: Record<DashboardProduct["status"], string> = {
  "in-stock": "bg-emerald-500/10 text-emerald-600",
  "low-stock": "bg-amber-500/10 text-amber-600",
  preorder: "bg-indigo-500/10 text-indigo-600",
};

const paymentBadges = [
  { label: "Cash on Delivery", method: "cod" },
  { label: "eSewa", method: "esewa" },
  { label: "Khalti", method: "khalti" },
];

const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  products,
  onAddToCart,
  onBuyNow,
  isLoading,
  onViewCatalog,
}) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <p className="mt-6 rounded-2xl border border-slate-100 px-4 py-6 text-center text-sm text-slate-500">
          Loading featured products...
        </p>
      );
    }

    if (!products.length) {
      return (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
          No featured products published yet. Once admins flag products as featured they will appear here automatically.
        </p>
      );
    }

    return (
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <article
            key={product.id}
            className="group flex min-w-0 flex-col rounded-2xl border border-slate-100 p-4 transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="relative overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={product.image}
                alt={product.name}
                className="h-40 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[product.status]}`}>
                {product.status.replace("-", " ")}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {product.category && (
                <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                  {product.category}
                </span>
              )}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">{product.name}</h3>
                <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600">
                  <Star size={12} fill="currentColor" className="text-amber-500" />
                  {product.rating.toFixed(1)}
                </div>
              </div>
              <p className="text-2xl font-semibold text-slate-900">Rs. {product.price.toLocaleString()}</p>
              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                {product.tags.map((tag) => (
                  <span key={`${product.id}-${tag}`} className="rounded-full bg-slate-100 px-3 py-1">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
              >
                Add to cart
              </button>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {paymentBadges.map((badge) => (
                  <button
                    key={badge.method}
                    type="button"
                    onClick={() => onBuyNow(product, badge.method)}
                    className="rounded-2xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:text-emerald-600"
                  >
                    {badge.label}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Featured products</h2>
          <p className="text-sm text-slate-500">Inspired by your browsing history</p>
        </div>
        <button
          type="button"
          onClick={onViewCatalog}
          disabled={!onViewCatalog}
          className="text-sm font-semibold text-emerald-600 transition hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
        >
          View catalog
        </button>
      </div>
      {renderContent()}
    </section>
  );
};

export default ProductShowcase;
