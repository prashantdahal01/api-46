import React from "react";
import { RefreshCw, Shield, Trash2, Users } from "lucide-react";
import { toast } from "react-hot-toast";
import { userApi, type UpdateUserPayload, type UsersQuery } from "../lib/api/users";
import type { AuthUser } from "../types/api";
import { formatDate } from "../utilities/formatter";

const roleLabels: Record<AuthUser["role"], string> = {
  admin: "Admin",
  seller: "Seller",
  customer: "Customer",
};

const statusLabels: Record<"active" | "inactive", string> = {
  active: "Active",
  inactive: "Inactive",
};

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = React.useState<AuthUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filters, setFilters] = React.useState({ role: "all", status: "all" });
  const [actionId, setActionId] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    try {
      setLoading(true);
      const params: UsersQuery = {};
      if (filters.role !== "all") {
        params.role = filters.role as AuthUser["role"];
      }
      if (filters.status !== "all") {
        params.status = filters.status as "active" | "inactive";
      }

      const response = await userApi.getUsers(params);
      setUsers(response.data ?? []);
    } catch (error) {
      console.error("Failed to fetch users", error);
      toast.error("Unable to load users");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUpdate = async (userId: string, payload: UpdateUserPayload) => {
    try {
      setActionId(userId);
      await userApi.updateUser(userId, payload);
      toast.success("User updated successfully");
      fetchUsers();
    } catch (error) {
      console.error("Failed to update user", error);
      toast.error("Unable to update user");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Delete this user?")) return;
    try {
      setActionId(userId);
      await userApi.deleteUser(userId);
      toast.success("User deleted");
      fetchUsers();
    } catch (error) {
      console.error("Failed to delete user", error);
      toast.error("Unable to delete user");
    } finally {
      setActionId(null);
    }
  };

  const summaryCards = React.useMemo(
    () => [
      { label: "Total users", value: users.length, icon: Users },
      { label: "Admins", value: users.filter((user) => user.role === "admin").length, icon: Shield },
      { label: "Active", value: users.filter((user) => user.status === "active").length, icon: RefreshCw },
    ],
    [users]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Admin</p>
          <h1 className="text-2xl font-semibold text-slate-900">User management</h1>
          <p className="text-sm text-slate-500">These records are pulled directly from the backend `/user` routes.</p>
        </div>
        <button
          type="button"
          onClick={fetchUsers}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:border-emerald-300 hover:text-emerald-600"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : undefined} />
          Refresh
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
              </div>
              <span className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                <Icon size={18} />
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-1 flex-col text-sm">
          <label className="text-xs font-semibold text-slate-500">Role filter</label>
          <select
            value={filters.role}
            onChange={(event) => setFilters((prev) => ({ ...prev, role: event.target.value }))}
            className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="seller">Seller</option>
            <option value="customer">Customer</option>
          </select>
        </div>
        <div className="flex flex-1 flex-col text-sm">
          <label className="text-xs font-semibold text-slate-500">Status filter</label>
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading users...
                </td>
              </tr>
            ) : users.length ? (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{user.name}</td>
                  <td className="px-4 py-3 text-slate-500">{user.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(event) =>
                        handleUpdate(user._id, { role: event.target.value as AuthUser["role"] })
                      }
                      className="rounded-xl border border-slate-200 px-2 py-1 text-xs"
                      disabled={actionId === user._id}
                    >
                      {Object.entries(roleLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={user.status ?? "inactive"}
                      onChange={(event) =>
                        handleUpdate(user._id, {
                          status: event.target.value as "active" | "inactive",
                        })
                      }
                      className="rounded-xl border border-slate-200 px-2 py-1 text-xs"
                      disabled={actionId === user._id}
                    >
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(user._id)}
                      disabled={actionId === user._id}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No users match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminUsersPage;
