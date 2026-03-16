import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import HeaderComponent from "../components/header";
import FooterComponent from "../components/footer/FooterComponent";
import ProductCard from "../components/product/ProductCard";
import { catalogApi } from "../lib/api/catalog";
import type { Brand, Category, Product } from "../types/api";

const HomePage: React.FC = () => {
  const [brands, setBrands] = React.useState<Brand[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    const fetchLandingData = async () => {
      try {
        setLoading(true);
        const [categoryRes, brandRes, productRes] = await Promise.all([
          catalogApi.getPublicCategories(),
          catalogApi.getPublicBrands(),
          catalogApi.getPublicProducts({ isFeature: true }),
        ]);

        if (ignore) return;
        setCategories(categoryRes?.data ?? []);
        setBrands(brandRes?.data ?? []);
        setProducts(productRes?.data ?? []);
      } catch (error) {
        console.error("Failed to load storefront data", error);
        if (!ignore) {
          toast.error("Unable to load storefront data. Please try again later.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchLandingData();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <HeaderComponent />

      <main className="min-h-screen bg-slate-50">
        <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-500">Ecommerce Platform</p>
          <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            Manage products, brands, and customer orders in a single workspace
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-600">
            Browse featured selections curated by our admins and start building your catalogue. Sign in to manage products
            or explore the shop to place new orders.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/products"
              className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-600"
            >
              Explore Products
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-8 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600"
            >
              Admin Login
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Shop by category</h2>
              <p className="text-sm text-slate-500">Browse the top categories published from the backend</p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-emerald-600 hover:underline">
              View catalogue
            </Link>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(categories ?? []).slice(0, 8).map((category) => (
              <div
                key={category._id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Category</p>
                <h3 className="text-lg font-semibold text-slate-900">{category.name}</h3>
                <p className="text-xs text-slate-500">Status: {category.status}</p>
              </div>
            ))}
            {!categories.length && !loading && (
              <p className="col-span-full text-sm text-slate-500">No categories published yet.</p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Featured brands</h2>
              <p className="text-sm text-slate-500">Synced directly from the backend brand module</p>
            </div>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(brands ?? []).slice(0, 5).map((brand) => (
              <div
                key={brand._id}
                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                  <span className="text-lg font-semibold text-slate-700">{brand.name.charAt(0).toUpperCase()}</span>
                </div>
                <p className="text-sm font-semibold text-slate-800">{brand.name}</p>
                <p className="text-xs uppercase tracking-wide text-slate-400">{brand.status}</p>
              </div>
            ))}
            {!brands.length && !loading && (
              <p className="col-span-full text-sm text-slate-500">No brands available yet.</p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Trending products</h2>
              <p className="text-sm text-slate-500">Recently synced from the backend inventory</p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-emerald-600 hover:underline">
              See all products
            </Link>
          </header>

          {loading ? (
            <div className="flex items-center justify-center py-10 text-slate-500">Loading products...</div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(products ?? []).slice(0, 6).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
              {!products.length && (
                <p className="col-span-full text-sm text-slate-500">Products will appear once admins add them.</p>
              )}
            </div>
          )}
        </section>
      </main>

      <FooterComponent />
    </>
  );
};

export default HomePage;
