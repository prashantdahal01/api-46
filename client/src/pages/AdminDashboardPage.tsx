import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Package, Layers, Tags, Users, RefreshCw } from "lucide-react";
import { catalogApi } from "../lib/api/catalog";
import { userApi } from "../lib/api/users";
import type { AuthUser, Brand, Category, Product } from "../types/api";
import { formatDate, formatMoney } from "../utilities/formatter";

type MetricCard = {
  label: string;
  value: number;
  icon: React.ComponentType<{ size?: number }>;
  href: string;
};

const AdminDashboardPage: React.FC = () => {
  const [metrics, setMetrics] = React.useState<MetricCard[]>([]);
  const [recentProducts, setRecentProducts] = React.useState<Product[]>([]);
  const [recentCategories, setRecentCategories] = React.useState<Category[]>([]);
  const [recentBrands, setRecentBrands] = React.useState<Brand[]>([]);
  const [recentUsers, setRecentUsers] = React.useState<AuthUser[]>([]);
  const [loading, setLoading] = React.useState(true);

  const loadDashboard = React.useCallback(async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, brandsRes, usersRes] = await Promise.all([
        catalogApi.getAdminProducts({ limit: 5 }),
        catalogApi.getAdminCategories({ limit: 5 }),
        catalogApi.getAdminBrands({ limit: 5 }),
        userApi.getUsers(),
      ]);

      const metricsPayload: MetricCard[] = [
        {
          label: "Products",
          value: productsRes.pagination?.total ?? productsRes.data?.length ?? 0,
          icon: Package,
          href: "/admin/products",
        },
        {
          label: "Categories",
          value: categoriesRes.pagination?.total ?? categoriesRes.data?.length ?? 0,
          icon: Layers,
          href: "/admin/categories",
        },
        {
          label: "Brands",
          value: brandsRes.pagination?.total ?? brandsRes.data?.length ?? 0,
          icon: Tags,
          href: "/admin/brands",
        },
        {
          label: "Users",
          value: usersRes.data?.length ?? 0,
          icon: Users,
          href: "/admin/users",
        },
      ];

      setMetrics(metricsPayload);
      setRecentProducts(productsRes.data?.slice(0, 5) ?? []);
      setRecentCategories(categoriesRes.data?.slice(0, 5) ?? []);
      setRecentBrands(brandsRes.data?.slice(0, 5) ?? []);
      setRecentUsers(usersRes.data?.slice(0, 5) ?? []);
    } catch (error) {
      console.error("Failed to load dashboard data", error);
      toast.error("Unable to load admin dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Admin</p>
          <h1 className="text-3xl font-semibold text-slate-900">Operational overview</h1>
          <p className="text-sm text-slate-500">
            Every widget below is backed by the live Express API you built (brands, categories, products, users).
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:border-emerald-300 hover:text-emerald-600"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : undefined} />
          Reload data
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            to={href}
            className="relative block overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
              </div>
              <span className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                <Icon size={20} />
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold text-emerald-600">View {label.toLowerCase()}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent products</h2>
              <p className="text-sm text-slate-500">Latest items from `/product/all-product`.</p>
            </div>
            <Link to="/admin/products" className="text-sm font-semibold text-emerald-600 hover:underline">
              Manage products
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Stock</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentProducts.length ? (
                  recentProducts.map((product) => (
                    <tr key={product._id}>
                      <td className="py-3 font-semibold text-slate-800">{product.name}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.status === "active"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="py-3 text-slate-500">{product.stock}</td>
                      <td className="py-3 font-semibold text-slate-900">{formatMoney(product.afterDiscount ?? product.price)}</td>
                      <td className="py-3 text-slate-500">{formatDate(product.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      {loading ? "Loading products..." : "No products found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">New users</h2>
              <p className="text-sm text-slate-500">Data mirrors the secured `/user` admin route.</p>
            </div>
            <Link to="/admin/users" className="text-sm font-semibold text-emerald-600 hover:underline">
              Manage users
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentUsers.length ? (
                  recentUsers.map((user) => (
                    <tr key={user._id}>
                      <td className="py-3 font-semibold text-slate-800">{user.name}</td>
                      <td className="py-3 text-slate-500">{user.role}</td>
                      <td className="py-3 text-slate-500">{user.status ?? "inactive"}</td>
                      <td className="py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      {loading ? "Loading users..." : "No users found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Featured categories</h2>
              <p className="text-sm text-slate-500">Sourced from `/category`.</p>
            </div>
            <Link to="/admin/categories" className="text-sm font-semibold text-emerald-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {recentCategories.length ? (
              recentCategories.map((category) => (
                <li key={category._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                  <div>
                    <p className="font-semibold text-slate-800">{category.name}</p>
                    <p className="text-xs text-slate-500">Updated {formatDate(category.updatedAt)}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      category.isFeature ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {category.status}
                  </span>
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-slate-200 px-3 py-6 text-center text-slate-500">
                {loading ? "Loading categories..." : "No categories available."}
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Featured brands</h2>
              <p className="text-sm text-slate-500">Pulled from `/brand`.</p>
            </div>
            <Link to="/admin/brands" className="text-sm font-semibold text-emerald-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {recentBrands.length ? (
              recentBrands.map((brand) => (
                <li key={brand._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                  <div>
                    <p className="font-semibold text-slate-800">{brand.name}</p>
                    <p className="text-xs text-slate-500">Updated {formatDate(brand.updatedAt)}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      brand.isFeature ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {brand.status}
                  </span>
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-slate-200 px-3 py-6 text-center text-slate-500">
                {loading ? "Loading brands..." : "No brands available."}
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
