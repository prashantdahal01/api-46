import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, ChevronDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/auth.context';
import { useTheme } from '../../context/ThemeContext';

type NavbarProps = {
  onToggleSidebar: () => void;
};

const pageTitles: Record<string, string> = {
  'admin/dashboard': 'Dashboard',
  'admin/products': 'Products',
  'admin/categories': 'Categories',
  'admin/brands': 'Brands',
  'admin/users': 'Users',
};

const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const [profileOpen, setProfileOpen] = React.useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle = React.useMemo(() => {
    const pathKey = location.pathname.replace(/^\/+|\/+$/g, '').replace(/\//g, '/');
    return pageTitles[pathKey] ?? 'Dashboard';
  }, [location.pathname]);

  const initials = React.useMemo(() => {
    if (!user?.name) {
      return 'PD';
    }
    const [first, second] = user.name.split(' ');
    return `${first?.[0] ?? ''}${second?.[0] ?? ''}`.toUpperCase() || user.name.slice(0, 2).toUpperCase();
  }, [user?.name]);

  const handleLogout = React.useCallback(() => {
    logout();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  React.useEffect(() => {
    const handleClose = () => setProfileOpen(false);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-sidebar)] px-4 shadow-[0_8px_30px_rgba(3,10,23,0.12)] sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={(event) => {
            event.stopPropagation();
            onToggleSidebar();
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)] md:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="flex flex-col">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">ADMIN</p>
          <h2 className="text-[18px] font-semibold leading-none text-[var(--text-primary)]">{pageTitle}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]">
          <Bell size={18} />
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--danger)] text-[10px] font-semibold text-white">
            3
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div className="relative">
          <button
            onClick={(event) => {
              event.stopPropagation();
              setProfileOpen((prev) => !prev);
            }}
            className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00C896] to-[#4E9EFF] text-sm font-semibold text-white">
              {initials}
            </span>
            <span className="hidden sm:inline">{user?.name ?? 'Admin'}</span>
            <ChevronDown size={14} className="text-[var(--text-muted)]" />
          </button>

          {profileOpen && (
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-2 text-sm shadow-[var(--shadow)]"
            >
              <button className="w-full rounded-lg px-3 py-2 text-left text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]">
                Profile
              </button>
              <button className="w-full rounded-lg px-3 py-2 text-left text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]">
                Settings
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  handleLogout();
                  setProfileOpen(false);
                }}
                className="mt-1 w-full rounded-lg px-3 py-2 text-left text-[var(--danger)] transition hover:bg-[var(--danger-muted)]"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
