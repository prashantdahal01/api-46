import React from "react";
import { cartApi } from "../lib/api/cart";
import type { CartItem as ApiCartItem } from "../types/api";
import type { CartItem as CartPanelItem } from "../components/user/dashboard/CartPanel";
import { mapCartItemsToPanel } from "../utilities/dashboard.helpers";

interface CartContextValue {
  items: ApiCartItem[];
  displayItems: CartPanelItem[];
  loading: boolean;
  refreshCart: () => Promise<void>;
  increment: (productId: string) => Promise<void>;
  decrement: (productId: string) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

const CartContext = React.createContext<CartContextValue | undefined>(undefined);

const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = React.useState<ApiCartItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  const refreshCart = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await cartApi.getCart({ limit: 100 });
      setItems(response?.data ?? []);
    } catch (error) {
      console.error("Failed to load cart", error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const applyAction = React.useCallback(
    async (action: () => Promise<unknown>) => {
      await action();
      await refreshCart();
    },
    [refreshCart]
  );

  const increment = React.useCallback(
    async (productId: string) => {
      await applyAction(() => cartApi.addToCart({ product: productId, quantity: 1 }));
    },
    [applyAction]
  );

  const decrement = React.useCallback(
    async (productId: string) => {
      const target = items.find((item) => {
        const id = typeof item.product === "string" ? item.product : item.product?._id;
        return id === productId;
      });
      if (!target) return;
      const decrementQty = target.quantity > 1 ? 1 : target.quantity;
      await applyAction(() => cartApi.removeFromCart({ product: productId, quantity: decrementQty }));
    },
    [applyAction, items]
  );

  const remove = React.useCallback(
    async (productId: string) => {
      const target = items.find((item) => {
        const id = typeof item.product === "string" ? item.product : item.product?._id;
        return id === productId;
      });
      if (!target) return;
      await applyAction(() => cartApi.removeFromCart({ product: productId, quantity: target.quantity }));
    },
    [applyAction, items]
  );

  const displayItems = React.useMemo(() => mapCartItemsToPanel(items), [items]);

  return (
    <CartContext.Provider value={{ items, displayItems, loading, refreshCart, increment, decrement, remove }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = React.useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};

export { CartProvider, useCart };
