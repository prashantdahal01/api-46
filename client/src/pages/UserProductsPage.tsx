import React from "react";
import { toast } from "react-hot-toast";
import ProductShowcase, { type DashboardProduct } from "../components/user/dashboard/ProductShowcase";
import { catalogApi } from "../lib/api/catalog";
import { toDashboardProduct, getStockStatus } from "../utilities/dashboard.helpers";
import { useCart } from "../context/cart.context";
import { useNavigate } from "react-router-dom";

const UserProductsPage: React.FC = () => {
  const [products, setProducts] = React.useState<DashboardProduct[]>([]);
  const [filtered, setFiltered] = React.useState<DashboardProduct[]>([]);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const { increment } = useCart();
  const navigate = useNavigate();

  const fetchProducts = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getPublicProducts({ status: "active" });
      const payload = response?.data ?? [];
      const mapped = payload.map((product) =>
        toDashboardProduct(product, { status: getStockStatus(product) })
      );
      setProducts(mapped);
      setFiltered(mapped);
    } catch (error) {
      console.error("Unable to load products", error);
      toast.error("Unable to load catalog");
      setProducts([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  React.useEffect(() => {
    if (!search) {
      setFiltered(products);
      return;
    }
    const term = search.toLowerCase();
    setFiltered(products.filter((product) => product.name.toLowerCase().includes(term)));
  }, [products, search]);

  const handleAddToCart = React.useCallback(
    async (product: DashboardProduct) => {
      try {
        await increment(product.id);
        toast.success(`${product.name} added to cart`);
      } catch (error) {
        console.error("Failed to add product", error);
        toast.error("Unable to update cart");
      }
    },
    [increment]
  );

  const handleBuyNow = React.useCallback(
    async (product: DashboardProduct) => {
      try {
        await increment(product.id);
        navigate("/user/cart", { state: { highlight: product.id } });
      } catch (error) {
        console.error("Buy now failed", error);
        toast.error("Unable to process request");
      }
    },
    [increment, navigate]
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">Catalog</p>
          <h2 className="text-2xl font-semibold text-slate-900">Explore trending products</h2>
          <p className="text-sm text-slate-500">Add items to your cart and finalize them on the checkout page.</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products..."
          className="w-full max-w-xs rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </header>
      <ProductShowcase
        products={filtered}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        isLoading={loading}
        onViewCatalog={() => navigate("/products")}
      />
    </section>
  );
};

export default UserProductsPage;
