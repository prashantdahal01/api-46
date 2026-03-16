import React from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LogOut, ShoppingCart, Settings, LayoutGrid } from "lucide-react";
import { useAuth } from "../../context/auth.context";
import { CartProvider } from "../../context/cart.context";

const navItems = [
  { label: "Dashboard", to: "/user/dashboard" },
  { label: "Products", to: "/user/products" },
  { label: "Cart", to: "/user/cart" },
  { label: "Payment", to: "/user/payment" },
  { label: "Orders", to: "/user/orders" },
  { label: "Settings", to: "/user/settings" },
];

const UserLayoutPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (location.pathname === "/user") {
      navigate("/user/dashboard", { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <CartProvider>
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Customer Area</p>
              <h1 className="text-2xl font-semibold text-slate-900">
                Welcome back{user?.name ? `, ${user.name}` : ""}
              </h1>
              <p className="text-sm text-slate-500">Manage purchases, payments, and profile without leaving this hub.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/user/cart")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-600"
              >
                <ShoppingCart size={16} />
                View cart
              </button>
              <button
                type="button"
                onClick={() => navigate("/user/settings")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-indigo-200 hover:text-indigo-600"
              >
                <Settings size={16} />
                Settings
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
          <div className="border-t border-slate-100 bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                      isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                    }`
                  }
                >
                  <LayoutGrid size={14} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">
          <Outlet />
        </main>
      </div>
    </CartProvider>
  );
};

export default UserLayoutPage;
