import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, ChevronDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/auth.context';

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
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains('dark'));
  const [profileOpen, setProfileOpen] = React.useState(false);
  const { user, logout } = useAuth();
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
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#2A2D3E] bg-[#13151F] px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={(event) => {
            event.stopPropagation();
            onToggleSidebar();
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2D3E] bg-[#1A1D27] text-[#F0F2F8] transition hover:bg-[#2A2D3E] md:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="flex flex-col">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8B8FA8]">ADMIN</p>
          <h2 className="text-[18px] font-semibold leading-none text-[#F0F2F8]">{pageTitle}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2D3E] bg-[#1A1D27] text-[#F0F2F8] transition hover:bg-[#2A2D3E]">
          <Bell size={18} />
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#FF4D6A] text-[10px] font-semibold text-white">
            3
          </span>
        </button>

        <button
          onClick={() => setDark((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2D3E] bg-[#1A1D27] text-[#F0F2F8] transition hover:bg-[#2A2D3E]"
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
            className="flex items-center gap-2 rounded-full border border-[#2A2D3E] bg-[#1A1D27] px-2 py-1.5 text-sm font-medium text-[#F0F2F8] transition hover:bg-[#2A2D3E]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00C896] to-[#4E9EFF] text-sm font-semibold text-white">
              {initials}
            </span>
            <span className="hidden sm:inline">{user?.name ?? 'Admin'}</span>
            <ChevronDown size={14} className="text-[#8B8FA8]" />
          </button>

          {profileOpen && (
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute right-0 mt-2 w-48 rounded-xl border border-[#2A2D3E] bg-[#1A1D27] p-2 text-sm shadow-xl"
            >
              <button className="w-full rounded-lg px-3 py-2 text-left text-[#F0F2F8] transition hover:bg-[#2A2D3E]">
                Profile
              </button>
              <button className="w-full rounded-lg px-3 py-2 text-left text-[#F0F2F8] transition hover:bg-[#2A2D3E]">
                Settings
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  handleLogout();
                  setProfileOpen(false);
                }}
                className="mt-1 w-full rounded-lg px-3 py-2 text-left text-[#FF4D6A] transition hover:bg-[#FF4D6A]/10"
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
