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
    <div className="admin-page-shell space-y-6">
      <header className="admin-page-header flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="admin-page-eyebrow">Catalog</p>
          <h1 className="admin-page-title">Categories</h1>
          <p className="admin-page-subtitle">Organize the storefront taxonomy.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="admin-btn-primary">
          <Plus size={16} />
          New Category
        </button>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <div className="admin-empty-state col-span-full">Loading categories...</div>
        ) : categories.length ? (
          categories.map((category) => (
            <article key={category._id} className="admin-card admin-card-hover p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">{category.status}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{category.name}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Updated {formatDate(category.updatedAt)}</p>
                </div>
                <button onClick={() => handleDelete(category._id)} className="admin-btn-danger">
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className={category.isFeature ? 'admin-badge admin-badge-featured' : 'admin-badge admin-badge-inactive'}>
                  Featured: {category.isFeature ? 'Yes' : 'No'}
                </span>
                <span className={category.inMenu ? 'admin-badge admin-badge-active' : 'admin-badge admin-badge-inactive'}>
                  Menu: {category.inMenu ? 'Shown' : 'Hidden'}
                </span>
              </div>
            </article>
          ))
        ) : (
          <div className="admin-empty-state col-span-full">No categories found.</div>
        )}
      </div>

      {pagination && (
        <div className="admin-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
          <span className="text-[var(--text-secondary)]">Page {pagination.page} of {pagination.totalPages}</span>
          <div className="admin-pagination">
            <button onClick={() => changePage('prev')} disabled={!canGoPrev}>Previous</button>
            <button onClick={() => changePage('next')} disabled={!canGoNext}>Next</button>
          </div>
        </div>
      )}

      <Modal title="New Category" open={modalOpen} onClose={() => setModalOpen(false)} widthClass="max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="admin-form-label">
            Name
            <Controller
              name="name"
              control={control}
              rules={{ required: "Category name is required" }}
              render={({ field, fieldState }) => (
                <>
                  <input {...field} className="admin-input mt-1" placeholder="Electronics" />
                  {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
                </>
              )}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="admin-form-label">
              Status
              <Controller name="status" control={control} render={({ field }) => (
                <select {...field} className="admin-select mt-1">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              )} />
            </label>
            <label className="admin-form-label">
              Feature category
              <Controller name="isFeature" control={control} render={({ field }) => (
                <select value={field.value ? 'true' : 'false'} onChange={(event) => field.onChange(event.target.value === 'true')} className="admin-select mt-1">
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              )} />
            </label>
          </div>

          <label className="admin-form-label">
            Show in menu
            <Controller name="inMenu" control={control} render={({ field }) => (
              <select value={field.value ? 'true' : 'false'} onChange={(event) => field.onChange(event.target.value === 'true')} className="admin-select mt-1">
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            )} />
          </label>

          <label className="admin-form-label">
            Icon
            <Controller name="icon" control={control} render={({ field }) => (
              <input type="file" accept="image/*" className="admin-input mt-1" onChange={(event) => field.onChange(event.target.files)} />
            )} />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { reset(defaultValues); setModalOpen(false); }} className="admin-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="admin-btn-primary">
              {submitting ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCategoriesPage;
