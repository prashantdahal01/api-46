import React from "react";
import { Search } from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { catalogApi } from "../lib/api/catalog";
import { cartApi } from "../lib/api/cart";
import type { Product } from "../types/api";
import { useAuth } from "../context/auth.context";

const ProductCatalogPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  const fetchProducts = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getPublicProducts({ search, status: "active" });
      setProducts(response.data ?? []);
    } catch (error) {
      console.error("Failed to load products", error);
      toast.error("Unable to fetch products");
    } finally {
      setLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    const debounce = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchProducts]);

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }
    try {
      await cartApi.addToCart({ product: product._id, quantity: 1 });
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      console.error("Add to cart failed", error);
      toast.error("Unable to add item to cart");
    }
  };

  return (
    <section className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Storefront</p>
            <h1 className="text-3xl font-semibold text-slate-900">Product catalogue</h1>
            <p className="text-sm text-slate-500">Live products pulled from the backend inventory.</p>
          </div>
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm shadow-sm focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </header>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            Loading products...
          </div>
        ) : products.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No products found. Admins may still be populating the inventory.
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductCatalogPage;
