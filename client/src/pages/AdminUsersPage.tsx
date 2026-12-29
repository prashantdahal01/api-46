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
    <div className="admin-page-shell space-y-6">
      <header className="admin-page-header flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="admin-page-eyebrow">Admin</p>
          <h1 className="admin-page-title">User management</h1>
          <p className="admin-page-subtitle">These records are pulled directly from the backend /user routes.</p>
        </div>
        <button type="button" onClick={() => void fetchUsers()} className="admin-btn-secondary">
          <RefreshCw size={16} className={loading ? "animate-spin" : undefined} />
          Refresh
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="admin-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">{label}</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{value}</p>
              </div>
              <span className="rounded-xl bg-[var(--accent-muted)] p-3 text-[var(--accent)]">
                <Icon size={18} />
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="admin-card flex flex-wrap gap-3 p-4">
        <div className="flex flex-1 flex-col text-sm">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Role filter</label>
          <select value={filters.role} onChange={(event) => setFilters((prev) => ({ ...prev, role: event.target.value }))} className="admin-select mt-2">
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="seller">Seller</option>
            <option value="customer">Customer</option>
          </select>
        </div>
        <div className="flex flex-1 flex-col text-sm">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Status filter</label>
          <select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))} className="admin-select mt-2">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      <section className="admin-table-card">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">Loading users...</td>
                </tr>
              ) : users.length ? (
                users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <strong>{user.name}</strong>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <select value={user.role} onChange={(event) => void handleUpdate(user._id, { role: event.target.value as AuthUser["role"] })} className="admin-select min-w-[120px]" disabled={actionId === user._id}>
                        {Object.entries(roleLabels).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select value={user.status ?? 'inactive'} onChange={(event) => void handleUpdate(user._id, { status: event.target.value as 'active' | 'inactive' })} className="admin-select min-w-[120px]" disabled={actionId === user._id}>
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td className="text-right">
                      <button type="button" onClick={() => void handleDelete(user._id)} disabled={actionId === user._id} className="admin-btn-danger">
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>
                    <div className="admin-empty-state">No users match the current filters.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminUsersPage;
