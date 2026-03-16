import type { CartItem as ApiCartItem, CartProduct, Product, Category } from "../types/api";
import type { DashboardProduct } from "../components/user/dashboard/ProductShowcase";
import type { CartItem as CartPanelItem } from "../components/user/dashboard/CartPanel";
import type { ActivityItem } from "../components/user/dashboard/ActivityFeed";

export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80";

export const relativeTimeFromNow = (timestamp?: string) => {
  if (!timestamp) return "just now";
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return "just now";
  const diff = Date.now() - parsed.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const getStockStatus = (product?: Product | CartProduct | null): DashboardProduct["status"] => {
  if (!product || typeof product.stock !== "number") {
    return "preorder";
  }
  if (product.stock > 10) return "in-stock";
  if (product.stock > 0) return "low-stock";
  return "preorder";
};

export const getProductImage = (product?: Product | CartProduct | null): string => {
  const image = product?.images?.find((img) => img?.url || img?.thumbUrl);
  return image?.url || image?.thumbUrl || DEFAULT_PRODUCT_IMAGE;
};

export const extractTags = (product?: Product | CartProduct | null): string[] => {
  if (!product) return [];
  const brandTag = typeof product.brand === "string" ? null : product.brand?.name;
  const categoryTags = Array.isArray(product.category)
    ? product.category
        .map((cat) => (typeof cat === "string" ? null : cat?.name))
        .filter((name): name is string => Boolean(name))
    : [];
  return [brandTag, ...categoryTags].filter(Boolean).slice(0, 3) as string[];
};

export const toDashboardProduct = (
  product?: Product | CartProduct | null,
  fallback: Partial<DashboardProduct> = {}
): DashboardProduct => {
  const tags = extractTags(product);
  const discountBoost =
    product && typeof product.discount === "number" ? Math.min(product.discount / 40, 0.6) : 0;
  const computedRating = fallback.rating ?? Math.min(4.9, 4.2 + discountBoost);
  const categoryName = (() => {
    if (Array.isArray(product?.category)) {
      const match = product?.category.find((cat): cat is Category => typeof cat !== "string");
      return match?.name;
    }
    if (product?.category && typeof product.category === "object") {
      return (product.category as Category)?.name;
    }
    return undefined;
  })();
  return {
    id: product?._id ?? fallback.id ?? product?.slug ?? "placeholder-product",
    name: product?.name ?? fallback.name ?? "Product",
    price: product?.afterDiscount ?? product?.price ?? fallback.price ?? 0,
    status: fallback.status ?? getStockStatus(product),
    rating: Number(computedRating.toFixed(1)),
    image: fallback.image ?? getProductImage(product),
    tags: fallback.tags ?? (tags.length ? tags : ["Online exclusive"]),
    category: fallback.category ?? categoryName,
  };
};

export const mapCartItemsToPanel = (items: ApiCartItem[]): CartPanelItem[] =>
  items.map((item) => {
    const cartProduct = typeof item.product === "string" ? undefined : item.product;
    const fallbackId = typeof item.product === "string" ? item.product : cartProduct?._id ?? item._id;
    const base = toDashboardProduct(cartProduct, {
      id: fallbackId,
      name: cartProduct?.name ?? "Product",
      price: item.unitPrice,
      status: getStockStatus(cartProduct),
      tags: cartProduct ? undefined : ["Recently added"],
    });

    return {
      ...base,
      quantity: item.quantity,
      price: item.unitPrice ?? base.price,
      cartId: item._id,
    };
  });

export const buildCartActivity = (
  items: ApiCartItem[],
  fallback: ActivityItem[]
): ActivityItem[] => {
  if (!items?.length) {
    return fallback;
  }

  const derived: ActivityItem[] = items.slice(0, 3).map((item) => {
    const cartProduct = typeof item.product === "string" ? undefined : item.product;
    return {
      title: `${cartProduct?.name ?? "Product"} x${item.quantity}`,
      time: relativeTimeFromNow(item.updatedAt || item.createdAt),
      description: `Rs. ${(item.unitPrice * item.quantity).toLocaleString()} added to cart`,
      icon: "shopping-cart",
      status: "info",
    };
  });

  return [...derived, ...fallback].slice(0, 5);
};
