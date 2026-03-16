import React from "react";
import { toast } from "react-hot-toast";
import { Gift, TrendingUp, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth.context";
import UserHero from "../components/user/dashboard/UserHero";
import ProductShowcase, { type DashboardProduct } from "../components/user/dashboard/ProductShowcase";
import CartPanel, { type CartItem as CartPanelItem } from "../components/user/dashboard/CartPanel";
import PaymentOptions from "../components/user/dashboard/PaymentOptions";
import ActivityFeed, { type ActivityItem } from "../components/user/dashboard/ActivityFeed";
import InsightsRow, { type InsightCard } from "../components/user/dashboard/InsightsRow";
import { catalogApi } from "../lib/api/catalog";
import { cartApi } from "../lib/api/cart";
import type { CartItem as ApiCartItem, CartProduct, Product } from "../types/api";

const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80";

const FALLBACK_FEATURED_PRODUCTS: DashboardProduct[] = [
  {
    id: "p-1",
    name: "Noise Cancelling Headphones",
    price: 8499,
    status: "in-stock",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=800&q=80",
    tags: ["48h battery", "Bluetooth 5.3"],
    category: "Electronics",
  },
  {
    id: "p-2",
    name: "Ergonomic Work Chair",
    price: 12999,
    status: "low-stock",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80",
    tags: ["Lumbar support", "Pre-assembled"],
    category: "Furniture",
  },
  {
    id: "p-3",
    name: "Smart Diffuser",
    price: 3499,
    status: "preorder",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1481277542470-605612bd2d61?auto=format&fit=crop&w=800&q=80",
    tags: ["App control", "Calming"],
    category: "Home",
  },
];

const STATIC_ACTIVITY: ActivityItem[] = [
  {
    title: "Order #A93K21 shipped",
    time: "2h ago",
    description: "Your package departed the logistics hub.",
    icon: "package",
    status: "success",
  },
  {
    title: "Reward unlocked",
    time: "Yesterday",
    description: "You earned Rs. 500 off on electronics.",
    icon: "gift",
    status: "info",
  },
  {
    title: "Payment verified",
    time: "2 days ago",
    description: "Visa **** 9451 was successfully verified.",
    icon: "shield",
    status: "success",
  },
];

const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  esewa: "eSewa",
  khalti: "Khalti",
};

const relativeTimeFromNow = (timestamp?: string) => {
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

const getStockStatus = (product?: Product | CartProduct | null): DashboardProduct["status"] => {
  if (!product || typeof product.stock !== "number") {
    return "preorder";
  }
  if (product.stock > 10) return "in-stock";
  if (product.stock > 0) return "low-stock";
  return "preorder";
};

const getProductImage = (product?: Product | CartProduct | null): string => {
  const image = product?.images?.find((img) => img?.url || img?.thumbUrl);
  return image?.url || image?.thumbUrl || DEFAULT_PRODUCT_IMAGE;
};

const extractTags = (product?: Product | CartProduct | null): string[] => {
  if (!product) return [];
  const brandTag = typeof product.brand === "string" ? null : product.brand?.name;
  const categoryTags = Array.isArray(product.category)
    ? product.category
        .map((cat) => (typeof cat === "string" ? null : cat?.name))
        .filter((name): name is string => Boolean(name))
    : [];
  return [brandTag, ...categoryTags].filter(Boolean).slice(0, 3) as string[];
};

const toDashboardProduct = (
  product?: Product | CartProduct | null,
  fallback: Partial<DashboardProduct> = {}
): DashboardProduct => {
  const tags = extractTags(product);
  const discountBoost =
    product && typeof product.discount === "number" ? Math.min(product.discount / 40, 0.6) : 0;
  const computedRating = fallback.rating ?? Math.min(4.9, 4.2 + discountBoost);
  return {
    id: product?._id ?? fallback.id ?? product?.slug ?? "placeholder-product",
    name: product?.name ?? fallback.name ?? "Product",
    price: product?.afterDiscount ?? product?.price ?? fallback.price ?? 0,
    status: fallback.status ?? getStockStatus(product),
    rating: Number(computedRating.toFixed(1)),
    image: fallback.image ?? getProductImage(product),
    tags: fallback.tags ?? (tags.length ? tags : ["Online exclusive"]),
    category: fallback.category ?? "General",
  };
};

const mapCartItemsToPanel = (items: ApiCartItem[]): CartPanelItem[] =>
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
    };
  });

const buildCartActivity = (items: ApiCartItem[]): ActivityItem[] => {
  if (!items?.length) {
    return STATIC_ACTIVITY;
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

  return [...derived, ...STATIC_ACTIVITY].slice(0, 5);
};

const UserDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [featuredProducts, setFeaturedProducts] = React.useState<DashboardProduct[]>(FALLBACK_FEATURED_PRODUCTS);
  const [productsLoading, setProductsLoading] = React.useState(true);
  const [cartItems, setCartItems] = React.useState<CartPanelItem[]>([]);
  const [cartLoading, setCartLoading] = React.useState(true);
  const [activityItems, setActivityItems] = React.useState<ActivityItem[]>(STATIC_ACTIVITY);
  const [rawCartItems, setRawCartItems] = React.useState<ApiCartItem[]>([]);
  const [liveProductIds, setLiveProductIds] = React.useState<string[]>([]);

  const syncCartState = React.useCallback((items: ApiCartItem[]) => {
    setRawCartItems(items);
    setCartItems(mapCartItemsToPanel(items));
    setActivityItems(buildCartActivity(items));
  }, []);

  const fetchFeaturedProducts = React.useCallback(async () => {
    try {
      setProductsLoading(true);
      const response = await catalogApi.getPublicProducts({ limit: 6, status: "active", isFeature: true });
      const payload = response?.data ?? [];
      if (payload.length) {
        setLiveProductIds(payload.map((product) => product._id));
        setFeaturedProducts(
          payload.slice(0, 3).map((product) =>
            toDashboardProduct(product, {
              status: getStockStatus(product),
            })
          )
        );
      } else {
        setLiveProductIds([]);
        setFeaturedProducts(FALLBACK_FEATURED_PRODUCTS);
      }
    } catch (error) {
      console.error("Failed to load featured products", error);
      toast.error("Unable to load featured products");
      setLiveProductIds([]);
      setFeaturedProducts(FALLBACK_FEATURED_PRODUCTS);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const fetchCart = React.useCallback(async () => {
    try {
      setCartLoading(true);
      const response = await cartApi.getCart({ limit: 6 });
      syncCartState(response?.data ?? []);
    } catch (error) {
      console.error("Failed to load cart", error);
      toast.error("Unable to load cart");
      syncCartState([]);
    } finally {
      setCartLoading(false);
    }
  }, [syncCartState]);

  React.useEffect(() => {
    fetchFeaturedProducts();
    fetchCart();
  }, [fetchFeaturedProducts, fetchCart]);

  const addToCart = React.useCallback(
    async (product: DashboardProduct): Promise<boolean> => {
      if (!user) {
        toast.error("Please login to add products to your cart");
        navigate("/login");
        return false;
      }
      if (!liveProductIds.includes(product.id)) {
        toast("This highlight is for layout preview. Browse the catalog for live items.", { icon: "ℹ️" });
        return false;
      }
      try {
        await cartApi.addToCart({ product: product.id, quantity: 1 });
        toast.success(`${product.name} added to cart`);
        fetchCart();
        return true;
      } catch (error) {
        console.error("Add to cart failed", error);
        toast.error("Unable to add product to cart");
        return false;
      }
    },
    [fetchCart, liveProductIds, navigate, user]
  );

  const handleAddToCart = React.useCallback(
    (product: DashboardProduct) => {
      void addToCart(product);
    },
    [addToCart]
  );

  const handleBuyNow = React.useCallback(
    (product: DashboardProduct, method: string) => {
      void (async () => {
        const added = await addToCart(product);
        if (added) {
          toast.success(`Initiated checkout via ${PAYMENT_LABELS[method] ?? "selected method"}`);
        }
      })();
    },
    [addToCart]
  );

  const handleRemoveFromCart = React.useCallback(
    (productId: string) => {
      const target = rawCartItems.find((item) => {
        const id = typeof item.product === "string" ? item.product : item.product?._id;
        return id === productId;
      });

      if (!target) {
        toast("Item already removed", { icon: "ℹ️" });
        return;
      }

      void (async () => {
        try {
          await cartApi.removeFromCart({ product: productId, quantity: target.quantity });
          toast.success("Item removed from cart");
          fetchCart();
        } catch (error) {
          console.error("Failed to remove cart item", error);
          toast.error("Unable to remove item");
        }
      })();
    },
    [fetchCart, rawCartItems]
  );

  const handleSelectPayment = React.useCallback((method: string) => {
    toast.success(`${PAYMENT_LABELS[method] ?? "Payment"} selected`);
  }, []);

  const handleViewCatalog = React.useCallback(() => {
    navigate("/products");
  }, [navigate]);

  const cartValue = React.useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const rewardProgress = React.useMemo(() => Math.min(100, Math.round(cartValue / 200)), [cartValue]);

  const insights = React.useMemo<InsightCard[]>(
    () => [
      {
        label: "Cart Value",
        value: `Rs. ${cartValue.toLocaleString()}`,
        change: cartItems.length ? `${cartItems.length} item(s) ready` : "Cart is empty",
        icon: ShoppingBag,
        accent: "bg-blue-50 border border-blue-200 text-blue-700",
        trend: cartItems.length > 0 ? "positive" : "neutral",
      },
      {
        label: "Reward Progress",
        value: `${rewardProgress}%`,
        change:
          rewardProgress >= 100
            ? "Voucher unlocked!"
            : `Rs. ${Math.max(0, 20000 - cartValue).toLocaleString()} to go`,
        icon: Gift,
        accent: "bg-amber-50 border border-amber-200 text-amber-700",
        trend: rewardProgress > 50 ? "positive" : "neutral",
      },
      {
        label: "Live Highlights",
        value: `${liveProductIds.length || FALLBACK_FEATURED_PRODUCTS.length}`,
        change: liveProductIds.length ? "Synced with catalog" : "Demo mode",
        icon: TrendingUp,
        accent: "bg-emerald-50 border border-emerald-200 text-emerald-700",
        trend: liveProductIds.length > 0 ? "positive" : "neutral",
      },
    ],
    [cartItems.length, cartValue, rewardProgress, liveProductIds.length]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <UserHero name={user?.name} onLogout={logout} />
        </div>

        {/* Insights Cards */}
        <div className="mb-8">
          <InsightsRow insights={insights} />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Column - Products & Activity */}
          <div className="lg:col-span-2 space-y-8">
            {/* Featured Products */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Featured Products</h2>
                    <p className="text-sm text-slate-600 mt-1">Curated picks just for you</p>
                  </div>
                  <button
                    onClick={handleViewCatalog}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    View All
                    <TrendingUp className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6">
                <ProductShowcase
                  products={featuredProducts}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                  isLoading={productsLoading}
                  onViewCatalog={handleViewCatalog}
                />
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-xl font-semibold text-slate-900">Recent Activity</h2>
                <p className="text-sm text-slate-600 mt-1">Your latest updates and actions</p>
              </div>
              <div className="p-6">
                <ActivityFeed items={activityItems} />
              </div>
            </div>
          </div>

          {/* Right Column - Cart & Payments */}
          <div className="space-y-8">
            {/* Cart Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-xl font-semibold text-slate-900">Your Cart</h2>
                <p className="text-sm text-slate-600 mt-1">Items ready for checkout</p>
              </div>
              <div className="p-6">
                <CartPanel items={cartItems} onRemove={handleRemoveFromCart} loading={cartLoading} />
              </div>
            </div>

            {/* Payment Options */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-xl font-semibold text-slate-900">Payment Methods</h2>
                <p className="text-sm text-slate-600 mt-1">Choose your preferred payment</p>
              </div>
              <div className="p-6">
                <PaymentOptions onSelect={handleSelectPayment} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboardPage;