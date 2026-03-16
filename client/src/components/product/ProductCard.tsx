import React from "react";
import { ShoppingCart } from "lucide-react";
import type { Product } from "../../types/api";
import { formatMoney } from "../../utilities/formatter";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  disableActions?: boolean;
}

const fallbackImage = "https://via.placeholder.com/640x480?text=Product";

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, disableActions }) => {
  const image = product.images?.[0]?.thumbUrl || product.images?.[0]?.url || fallbackImage;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950">
      <div className="relative">
        <img
          src={image}
          alt={product.name}
          className="h-48 w-full object-cover"
          loading="lazy"
        />
        {product.isFeature && (
          <span className="absolute left-4 top-4 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            Featured
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">SKU: {product.sku}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">{product.name}</h3>
        </div>
        <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{product.description}</p>
        <div className="mt-auto flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Price</p>
            <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
              {formatMoney(product.afterDiscount ?? product.price)}
            </p>
          </div>
          {onAddToCart && (
            <button
              type="button"
              disabled={disableActions}
              onClick={() => onAddToCart(product)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShoppingCart size={16} />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
