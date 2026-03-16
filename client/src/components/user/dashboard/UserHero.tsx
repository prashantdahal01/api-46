import React from "react";
import { BellRing, LogOut } from "lucide-react";

interface UserHeroProps {
  name?: string;
  onLogout: () => void;
}

const UserHero: React.FC<UserHeroProps> = ({ name, onLogout }) => {
  return (
    <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-xl lg:p-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">Customer</p>
          <h1 className="mt-2 text-3xl font-semibold lg:text-4xl">Welcome back{name ? `, ${name}` : ""}</h1>
          <p className="mt-2 text-sm text-slate-200 lg:max-w-xl">
            Monitor live orders, reward progress, and saved payments—all optimized for any device.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
          >
            <BellRing size={16} />
            Notifications
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default UserHero;
