import React from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Box, ChevronRight, Layers, Package, RefreshCw, Tags, Users } from 'lucide-react';
import { catalogApi } from '../lib/api/catalog';
import { userApi } from '../lib/api/users';
import type { AuthUser, Brand, Category, Product } from '../types/api';
import { formatDate, formatMoney } from '../utilities/formatter';

type MetricCard = {
  label: string;
  value: number;
  icon: React.ElementType;
  href: string;
};

const metricStyles: Record<string, { iconColor: string; iconBg: string; textColor: string }> = {
  Products: { iconColor: '#00C896', iconBg: 'bg-[#00C89615]', textColor: 'text-[#00C896]' },
  Categories: { iconColor: '#4E9EFF', iconBg: 'bg-[#4E9EFF15]', textColor: 'text-[#4E9EFF]' },
  Brands: { iconColor: '#FFB547', iconBg: 'bg-[#FFB54715]', textColor: 'text-[#FFB547]' },
  Users: { iconColor: '#A78BFA', iconBg: 'bg-[#A78BFA15]', textColor: 'text-[#A78BFA]' },
};

const getStatusBadgeClass = (status?: string) => {
  const value = status?.toLowerCase();
  if (value === 'active') {
    return 'border border-[#00C89630] bg-[#00C89615] text-[#00C896]';
  }
  if (value === 'inactive') {
    return 'border border-[#FF4D6A30] bg-[#FF4D6A15] text-[#FF4D6A]';
  }
  if (value === 'pending') {
    return 'border border-[#FFB54730] bg-[#FFB54715] text-[#FFB547]';
  }
  return 'border border-[#2A2D3E] bg-[#1E2130] text-[#8B8FA8]';
};

const getRoleBadgeClass = (role?: string) => {
  const value = role?.toLowerCase();
  if (value === 'admin') {
    return 'border border-[#A78BFA30] bg-[#A78BFA15] text-[#A78BFA]';
  }
  return 'border border-[#4E9EFF30] bg-[#4E9EFF15] text-[#4E9EFF]';
};

const getAvatarPalette = (name?: string) => {
  const letter = name?.trim().charAt(0)?.toUpperCase() ?? 'A';
  if (['A', 'B', 'C', 'D', 'E', 'F'].includes(letter)) {
    return 'from-[#00C896] to-[#4E9EFF]';
  }
  if (['G', 'H', 'I', 'J', 'K', 'L'].includes(letter)) {
    return 'from-[#4E9EFF] to-[#00C896]';
  }
  if (['M', 'N', 'O', 'P', 'Q', 'R'].includes(letter)) {
    return 'from-[#A78BFA] to-[#4E9EFF]';
  }
  return 'from-[#FFB547] to-[#FF4D6A]';
};

const getUserInitials = (name?: string) => {
  if (!name) {
    return 'PD';
  }
  const [first, second] = name.split(' ');
  return `${first?.[0] ?? ''}${second?.[0] ?? ''}`.toUpperCase() || name.slice(0, 2).toUpperCase();
};

const formatJoinedDate = (value?: string) => {
  if (!value) {
    return 'Unknown';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 30) {
    if (diffDays < 1) {
      return 'today';
    }
    if (diffDays === 1) {
      return '1 day ago';
    }
    return `${diffDays} days ago`;
  }

  const months = Math.floor(diffDays / 30);
  if (months < 12) {
    return `${months} month${months === 1 ? '' : 's'} ago`;
  }

  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? '' : 's'} ago`;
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
          label: 'Products',
          value: productsRes.pagination?.total ?? productsRes.data?.length ?? 0,
          icon: Package,
          href: '/admin/products',
        },
        {
          label: 'Categories',
          value: categoriesRes.pagination?.total ?? categoriesRes.data?.length ?? 0,
          icon: Layers,
          href: '/admin/categories',
        },
        {
          label: 'Brands',
          value: brandsRes.pagination?.total ?? brandsRes.data?.length ?? 0,
          icon: Tags,
          href: '/admin/brands',
        },
        {
          label: 'Users',
          value: usersRes.data?.length ?? 0,
          icon: Users,
          href: '/admin/users',
        },
      ];

      setMetrics(metricsPayload);
      setRecentProducts(productsRes.data?.slice(0, 5) ?? []);
      setRecentCategories(categoriesRes.data?.slice(0, 5) ?? []);
      setRecentBrands(brandsRes.data?.slice(0, 5) ?? []);
      setRecentUsers(usersRes.data?.slice(0, 5) ?? []);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
      toast.error('Unable to load admin dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#2A2D3E] bg-[#13151F] px-6 py-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[3px] text-[#8B8FA8]">ADMIN</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.5px] text-[#F0F2F8]">Operational overview</h1>
          <p className="mt-1 text-[14px] text-[#4A4D62]">
            Every widget below is backed by the live Express API you built (brands, categories, products, users).
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-lg border border-[#2A2D3E] bg-transparent px-4 py-2 text-sm font-medium text-[#8B8FA8] transition hover:border-[#00C896] hover:text-[#00C896]"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
          Reload data
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, href }) => {
          const accent = metricStyles[label] ?? metricStyles.Products;
          return (
            <Link
              key={label}
              to={href}
              className="stat-card relative block overflow-hidden rounded-[12px] border border-[#2A2D3E] bg-[#1A1D27] p-6"
            >
              <div className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(0,200,150,0.18)_0%,transparent_70%)]" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[1.5px] text-[#4A4D62]">{label}</p>
                  <p className="mt-3 text-[36px] font-bold tabular-nums text-[#F0F2F8]">{value}</p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-[10px] ${accent.iconBg}`}>
                  <Icon size={20} style={{ color: accent.iconColor }} />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className={`text-[13px] font-medium ${accent.textColor}`}>View {label.toLowerCase()}</p>
                <span className={`inline-flex items-center gap-1 text-[13px] font-medium ${accent.textColor}`}>
                  Open <ChevronRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[12px] border border-[#2A2D3E] bg-[#1A1D27] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#F0F2F8]">Recent products</h2>
              <p className="mt-1 text-[13px] text-[#4A4D62]">Latest items from /product/all-product</p>
            </div>
            <Link to="/admin/products" className="inline-flex items-center gap-1 rounded-lg border border-[#2A2D3E] px-3 py-1.5 text-[13px] font-medium text-[#00C896] transition hover:bg-[#00C89615]">
              Manage products <ChevronRight size={14} />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#2A2D3E]">
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Name</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Status</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Stock</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Price</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Created</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.length ? (
                  recentProducts.map((product) => (
                    <tr key={product._id ?? product.name} className="h-[52px] border-b border-[#1E2130] transition-colors hover:bg-[#1E2130]">
                      <td className="py-3 pr-4 text-[14px] font-medium text-[#F0F2F8]">{product.name}</td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium ${getStatusBadgeClass(product.status)}`}>
                          {product.status ?? 'inactive'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-[14px] text-[#8B8FA8]">{product.stock ?? 0}</td>
                      <td className="py-3 pr-4 text-[14px] font-medium text-[#F0F2F8]">{formatMoney(product.afterDiscount ?? product.price)}</td>
                      <td className="py-3 text-[14px] text-[#8B8FA8]">{formatDate(product.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6">
                      <div className="mx-auto flex h-[120px] max-w-sm flex-col items-center justify-center rounded-xl border border-dashed border-[#2A2D3E] bg-[#171A24] px-4 text-center">
                        <Box size={24} className="mb-2 text-[#2A2D3E]" />
                        <p className="text-[14px] text-[#4A4D62]">{loading ? 'Loading products...' : 'No products yet'}</p>
                        {!loading && (
                          <Link to="/admin/products" className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[#00C896] px-3 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#00C896]/90">
                            + Add product
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#2A2D3E] bg-[#1A1D27] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#F0F2F8]">New users</h2>
              <p className="mt-1 text-[13px] text-[#4A4D62]">Data mirrors the secured /user admin route</p>
            </div>
            <Link to="/admin/users" className="inline-flex items-center gap-1 rounded-lg border border-[#2A2D3E] px-3 py-1.5 text-[13px] font-medium text-[#00C896] transition hover:bg-[#00C89615]">
              Manage users <ChevronRight size={14} />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#2A2D3E]">
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Name</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Role</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Status</th>
                  <th className="pb-3 text-left text-[11px] font-semibold uppercase tracking-[1.2px] text-[#4A4D62]">Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.length ? (
                  recentUsers.map((user) => (
                    <tr key={user._id ?? user.name} className="h-[52px] border-b border-[#1E2130] transition-colors hover:bg-[#1E2130]">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarPalette(user.name)} text-[11px] font-semibold text-white`}>
                            {getUserInitials(user.name).slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-[14px] font-medium text-[#F0F2F8]">{user.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium ${getRoleBadgeClass(user.role)}`}>
                          {user.role ?? 'user'}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium ${getStatusBadgeClass(user.status)}`}>
                          {user.status ?? 'inactive'}
                        </span>
                      </td>
                      <td className="py-3 text-[14px] text-[#4A4D62]">{formatJoinedDate(user.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[14px] text-[#4A4D62]">
                      {loading ? 'Loading users...' : 'No users found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[12px] border border-[#2A2D3E] bg-[#1A1D27] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#F0F2F8]">Featured categories</h2>
              <p className="mt-1 text-[13px] text-[#4A4D62]">Sourced from /category</p>
            </div>
            <Link to="/admin/categories" className="text-[13px] font-medium text-[#00C896] hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {recentCategories.length ? (
              recentCategories.map((category) => (
                <li key={category._id} className="flex items-center justify-between rounded-xl border border-[#2A2D3E] bg-[#171A24] px-3 py-3">
                  <div>
                    <p className="font-semibold text-[#F0F2F8]">{category.name}</p>
                    <p className="mt-1 text-[12px] text-[#4A4D62]">Updated {formatDate(category.updatedAt)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${category.isFeature ? 'bg-[#00C89615] text-[#00C896]' : 'bg-[#1E2130] text-[#8B8FA8]'}`}>
                    {category.status}
                  </span>
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-[#2A2D3E] bg-[#171A24] px-3 py-6 text-center text-[#4A4D62]">
                {loading ? 'Loading categories...' : 'No categories available.'}
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-[12px] border border-[#2A2D3E] bg-[#1A1D27] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#F0F2F8]">Featured brands</h2>
              <p className="mt-1 text-[13px] text-[#4A4D62]">Pulled from /brand</p>
            </div>
            <Link to="/admin/brands" className="text-[13px] font-medium text-[#00C896] hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {recentBrands.length ? (
              recentBrands.map((brand) => (
                <li key={brand._id} className="flex items-center justify-between rounded-xl border border-[#2A2D3E] bg-[#171A24] px-3 py-3">
                  <div>
                    <p className="font-semibold text-[#F0F2F8]">{brand.name}</p>
                    <p className="mt-1 text-[12px] text-[#4A4D62]">Updated {formatDate(brand.updatedAt)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${brand.isFeature ? 'bg-[#00C89615] text-[#00C896]' : 'bg-[#1E2130] text-[#8B8FA8]'}`}>
                    {brand.status}
                  </span>
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-[#2A2D3E] bg-[#171A24] px-3 py-6 text-center text-[#4A4D62]">
                {loading ? 'Loading brands...' : 'No brands available.'}
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
