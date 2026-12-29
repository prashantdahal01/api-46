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
  const widthClass = collapsed ? 'md:w-20' : 'md:w-[240px]';

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onCloseMobile} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[var(--border)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] transition-all duration-300 ${widthClass} w-64 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
          <div className={`flex items-center gap-3 ${collapsed ? 'md:hidden' : 'md:flex'}`}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C896] to-[#4E9EFF] font-semibold text-white shadow-lg shadow-[#00C896]/20">
              CMS
            </span>
            <span className={`text-base font-semibold text-[var(--text-primary)] ${collapsed ? 'md:hidden' : 'inline'}`}>Content Hub</span>
          </div>
          <button
            onClick={onToggleCollapse}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)] md:flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-6">
          <ul className="space-y-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `group flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-[14px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'border-l-[3px] border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    }`
                  }
                  onClick={onCloseMobile}
                >
                  <Icon size={18} strokeWidth={1.5} />
                  <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col px-3 pb-6">
          <div className="mx-1 mb-4 h-px bg-[var(--border)]" />
          <button className={`group flex w-full items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-all duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] ${collapsed ? 'justify-center' : ''}`}>
            <Settings size={18} strokeWidth={1.5} />
            <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>Settings</span>
          </button>
          <button className={`group mt-2 flex w-full items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-all duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] ${collapsed ? 'justify-center' : ''}`}>
            <LogOut size={18} strokeWidth={1.5} />
            <span className={`${collapsed ? 'md:hidden' : 'inline'}`}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
