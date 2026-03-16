import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Layers,
  Tags,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
};

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/brands', label: 'Brands', icon: Tags },
  { to: '/admin/users', label: 'Users', icon: Users },
];

const Sidebar: React.FC<SidebarProps> = ({ collapsed, mobileOpen, onCloseMobile, onToggleCollapse }) => {
  const widthClass = collapsed ? 'md:w-20' : 'md:w-64';

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={onCloseMobile} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-white/90 backdrop-blur dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ${widthClass} w-64 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className={`flex items-center gap-2 ${collapsed ? 'md:hidden' : 'md:flex'}`}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white font-bold">
              CMS
            </span>
            <span className="text-lg font-semibold text-slate-900 dark:text-white hidden md:inline">Content Hub</span>
          </div>
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`
                  }
                  onClick={onCloseMobile}
                >
                  <Icon className="h-4 w-4" />
                  <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto px-4 pb-6">
          <button className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 ${collapsed ? 'justify-center' : ''}`}>
            <Settings className="h-4 w-4" />
            <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>Settings</span>
          </button>
          <button className={`group mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 ${collapsed ? 'justify-center' : ''}`}>
            <LogOut className="h-4 w-4" />
            <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
