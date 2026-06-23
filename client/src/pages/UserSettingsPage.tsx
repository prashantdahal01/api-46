import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "react-hot-toast";
import { ShieldCheck, BellRing, Save } from "lucide-react";
import { useAuth } from "../context/auth.context";
import { userApi } from "../lib/api/users";

const PREF_KEY = "cms-user-preferences";

type Preferences = {
  marketingEmails: boolean;
  orderUpdates: boolean;
  productAlerts: boolean;
};

const defaultPreferences: Preferences = {
  marketingEmails: true,
  orderUpdates: true,
  productAlerts: false,
};

const loadPreferences = (): Preferences => {
  try {
    const cached = localStorage.getItem(PREF_KEY);
    if (!cached) return defaultPreferences;
    const parsed = JSON.parse(cached) as Partial<Preferences>;
    return { ...defaultPreferences, ...parsed };
  } catch (error) {
    console.warn("Failed to parse preferences", error);
    return defaultPreferences;
  }
};

const persistPreferences = (prefs: Preferences) => {
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
};

export default function UserSettingsPage() {
  const { user, refreshProfile } = useAuth();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences());

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || "",
        email: user.email || "",
        phone: (user.phone as string) || "",
        address: (user.address as string) || "",
      });
    }
  }, [user]);

  const formDisabled = useMemo(() => !user?._id || profileLoading, [profileLoading, user?._id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user?._id) {
      toast.error("Missing user information");
      return;
    }

    try {
      setProfileLoading(true);
      await userApi.updateUser(user._id, profile);
      await refreshProfile();
      toast.success("Profile updated");
    } catch (error) {
      console.error(error);
      toast.error("Unable to update profile right now");
    } finally {
      setProfileLoading(false);
    }
  };

  const togglePreference = (key: keyof Preferences) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      persistPreferences(updated);
      return updated;
    });
  };

  return (
    <section className="space-y-8">
      <header className="space-y-1">
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-500">Profile Controls</p>
        <h1 className="text-3xl font-semibold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500">
          Update your personal information, communication preferences, and security options.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500">
            <ShieldCheck className="h-5 w-5" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Personal Info</h2>
              <p className="text-sm">These details appear across orders and invoices.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-600">
              Full name
              <input
                type="text"
                value={profile.name}
                onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
                disabled={formDisabled}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-600">
              Email address
              <input
                type="email"
                value={profile.email}
                onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
                disabled={formDisabled}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-600">
              Phone number
              <input
                type="tel"
                value={profile.phone}
                onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
                disabled={formDisabled}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-600">
              Shipping address
              <input
                type="text"
                value={profile.address}
                onChange={(event) =>
                  setProfile((prev) => ({ ...prev, address: event.target.value }))
                }
                className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none"
                disabled={formDisabled}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={formDisabled}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <Save className="h-4 w-4" />
            {profileLoading ? "Saving..." : "Save changes"}
          </button>
        </form>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-500">
              <BellRing className="h-5 w-5" />
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Notifications</h3>
                <p className="text-sm">Decide how we reach out to you.</p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {(
                [
                  { key: "orderUpdates", label: "Order updates", desc: "Shipping, delivery, and payment alerts." },
                  { key: "productAlerts", label: "Product drops", desc: "Early access to new launches." },
                  { key: "marketingEmails", label: "Tips & promos", desc: "Occasional news and discounts." },
                ] as const
              ).map((pref) => (
                <label key={pref.key} className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50/70 p-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{pref.label}</p>
                    <p className="text-xs text-slate-500">{pref.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences[pref.key]}
                    onChange={() => togglePreference(pref.key)}
                    className="h-5 w-5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-400"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-rose-50/60 p-6 text-sm text-rose-700">
            <p className="font-semibold">Need to leave?</p>
            <p>You can always sign out from the header or contact support to deactivate the account.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
