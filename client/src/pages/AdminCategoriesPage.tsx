import React from "react";
import { useForm, Controller } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import Modal from "../components/common/Modal";
import { catalogApi } from "../lib/api/catalog";
import type { Category, Pagination } from "../types/api";
import { formatDate } from "../utilities/formatter";

interface CategoryFormValues {
  name: string;
  status: "active" | "inactive";
  isFeature: boolean;
  inMenu: boolean;
  icon?: FileList | null;
}

const defaultValues: CategoryFormValues = {
  name: "",
  status: "inactive",
  isFeature: false,
  inMenu: false,
  icon: null,
};

const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [pagination, setPagination] = React.useState<Pagination | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [query, setQuery] = React.useState({ page: 1, limit: 12 });

  const { control, handleSubmit, reset } = useForm<CategoryFormValues>({ defaultValues });

  const fetchCategories = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getAdminCategories(query);
      setCategories(response.data ?? []);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Failed to fetch categories", error);
      toast.error("Unable to load categories");
    } finally {
      setLoading(false);
    }
  }, [query]);

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("status", values.status);
      formData.append("isFeature", String(values.isFeature));
      formData.append("inMenu", String(values.inMenu));
      if (values.icon?.[0]) {
        formData.append("icon", values.icon[0]);
      }

      await catalogApi.createCategory(formData);
      toast.success("Category created successfully");
      setModalOpen(false);
      reset(defaultValues);
      fetchCategories();
    } catch (error) {
      console.error("Category creation failed", error);
      toast.error("Unable to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await catalogApi.deleteCategory(categoryId);
      toast.success("Category deleted");
      fetchCategories();
    } catch (error) {
      console.error("Failed to delete category", error);
      toast.error("Unable to delete category");
    }
  };

  const canGoPrev = (pagination?.page ?? 1) > 1;
  const canGoNext = pagination ? pagination.page < pagination.totalPages : false;

  const changePage = (direction: "prev" | "next") => {
    setQuery((prev) => ({
      ...prev,
      page: direction === "prev" ? Math.max(1, prev.page - 1) : prev.page + 1,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
          <p className="text-sm text-slate-500">Organize the storefront taxonomy.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600"
        >
          <Plus size={16} />
          New Category
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-500">
            Loading categories...
          </div>
        ) : categories.length ? (
          categories.map((category) => (
            <div key={category._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{category.status}</p>
                  <h3 className="text-lg font-semibold text-slate-900">{category.name}</h3>
                  <p className="text-xs text-slate-500">Updated {formatDate(category.updatedAt)}</p>
                </div>
                <button
                  onClick={() => handleDelete(category._id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
              <div className="mt-4 flex gap-2 text-xs">
                <span className={`rounded-full px-3 py-1 ${category.isFeature ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-200 text-slate-600"}`}>
                  Feature: {category.isFeature ? "Yes" : "No"}
                </span>
                <span className={`rounded-full px-3 py-1 ${category.inMenu ? "bg-indigo-500/10 text-indigo-600" : "bg-slate-200 text-slate-600"}`}>
                  Menu: {category.inMenu ? "Shown" : "Hidden"}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-500">
            No categories found.
          </div>
        )}
      </div>

      {pagination && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => changePage("prev")}
              disabled={!canGoPrev}
              className="rounded-xl border border-slate-200 px-3 py-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => changePage("next")}
              disabled={!canGoNext}
              className="rounded-xl border border-slate-200 px-3 py-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <Modal title="New Category" open={modalOpen} onClose={() => setModalOpen(false)} widthClass="max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="flex flex-col text-sm font-medium text-slate-700">
            Name
            <Controller
              name="name"
              control={control}
              rules={{ required: "Category name is required" }}
              render={({ field, fieldState }) => (
                <>
                  <input
                    {...field}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                    placeholder="Electronics"
                  />
                  {fieldState.error && (
                    <span className="text-xs text-rose-500">{fieldState.error.message}</span>
                  )}
                </>
              )}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Status
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <select {...field} className="mt-1 rounded-xl border border-slate-200 px-3 py-2">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                )}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Feature category
              <Controller
                name="isFeature"
                control={control}
                render={({ field }) => (
                  <select
                    value={field.value ? "true" : "false"}
                    onChange={(event) => field.onChange(event.target.value === "true")}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                )}
              />
            </label>
          </div>

          <label className="flex flex-col text-sm font-medium text-slate-700">
            Show in menu
            <Controller
              name="inMenu"
              control={control}
              render={({ field }) => (
                <select
                  value={field.value ? "true" : "false"}
                  onChange={(event) => field.onChange(event.target.value === "true")}
                  className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              )}
            />
          </label>

          <label className="flex flex-col text-sm font-medium text-slate-700">
            Icon
            <Controller
              name="icon"
              control={control}
              render={({ field }) => (
                <input
                  type="file"
                  accept="image/*"
                  className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                  onChange={(event) => field.onChange(event.target.files)}
                />
              )}
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                reset(defaultValues);
                setModalOpen(false);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCategoriesPage;
