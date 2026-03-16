import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun, ChevronDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/auth.context';

type NavbarProps = {
  onToggleSidebar: () => void;
};

const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains('dark'));
  const [profileOpen, setProfileOpen] = React.useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = React.useMemo(() => {
    if (!user?.name) {
      return 'US';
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
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  React.useEffect(() => {
    const handleClose = () => setProfileOpen(false);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          onClick={(event) => {
            event.stopPropagation();
            onToggleSidebar();
          }}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 md:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="relative hidden sm:block flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            className="w-full rounded-xl border border-slate-200 bg-white/70 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-emerald-400"
            placeholder="Search dashboard..."
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-transparent bg-white text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10">
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-semibold text-white">4</span>
        </button>

        <button
          onClick={() => setDark((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          aria-label="Toggle theme"
        >
          {dark ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div className="relative">
          <button
            onClick={(event) => {
              event.stopPropagation();
              setProfileOpen((prev) => !prev);
            }}
            className="flex items-center gap-2 rounded-xl border border-transparent bg-white px-2 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-indigo-500 text-white text-sm font-semibold">
              {initials}
            </span>
            <span className="hidden sm:inline">{user?.name ?? 'Admin'}</span>
            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {profileOpen && (
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <button className="w-full rounded-lg px-3 py-2 text-left text-slate-600 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Profile
              </button>
              <button className="w-full rounded-lg px-3 py-2 text-left text-slate-600 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                Settings
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  handleLogout();
                  setProfileOpen(false);
                }}
                className="mt-1 w-full rounded-lg px-3 py-2 text-left text-red-600 transition hover:bg-red-50 dark:hover:bg-red-500/10"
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
