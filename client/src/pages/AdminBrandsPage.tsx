import React from "react";
import { useForm, Controller } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import Modal from "../components/common/Modal";
import { catalogApi } from "../lib/api/catalog";
import type { Brand, Pagination } from "../types/api";
import { formatDate } from "../utilities/formatter";

interface BrandFormValues {
  name: string;
  status: "active" | "inactive";
  isFeature: boolean;
  logo?: FileList | null;
}

const defaultValues: BrandFormValues = {
  name: "",
  status: "inactive",
  isFeature: false,
  logo: null,
};

const AdminBrandsPage: React.FC = () => {
  const [brands, setBrands] = React.useState<Brand[]>([]);
  const [pagination, setPagination] = React.useState<Pagination | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [query, setQuery] = React.useState({ page: 1, limit: 12 });

  const { control, handleSubmit, reset } = useForm<BrandFormValues>({ defaultValues });

  const fetchBrands = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getAdminBrands(query);
      setBrands(response.data ?? []);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Failed to fetch brands", error);
      toast.error("Unable to load brands");
    } finally {
      setLoading(false);
    }
  }, [query]);

  React.useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const onSubmit = async (values: BrandFormValues) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("status", values.status);
      formData.append("isFeature", String(values.isFeature));
      if (values.logo?.[0]) {
        formData.append("logo", values.logo[0]);
      }

      await catalogApi.createBrand(formData);
      toast.success("Brand created successfully");
      setModalOpen(false);
      reset(defaultValues);
      fetchBrands();
    } catch (error) {
      console.error("Brand creation failed", error);
      toast.error("Unable to create brand");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (brandId: string) => {
    if (!confirm("Delete this brand?")) return;
    try {
      await catalogApi.deleteBrand(brandId);
      toast.success("Brand deleted");
      fetchBrands();
    } catch (error) {
      console.error("Failed to delete brand", error);
      toast.error("Unable to delete brand");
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
          <h1 className="admin-page-title">Brands</h1>
          <p className="admin-page-subtitle">Curate the vendors available in the storefront.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="admin-btn-primary">
          <Plus size={16} />
          New Brand
        </button>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <div className="admin-empty-state col-span-full">Loading brands...</div>
        ) : brands.length ? (
          brands.map((brand) => (
            <article key={brand._id} className="admin-card admin-card-hover p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">{brand.status}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{brand.name}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Updated {formatDate(brand.updatedAt)}</p>
                </div>
                <button onClick={() => handleDelete(brand._id)} className="admin-btn-danger">
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className={brand.isFeature ? 'admin-badge admin-badge-featured' : 'admin-badge admin-badge-inactive'}>
                  Featured: {brand.isFeature ? 'Yes' : 'No'}
                </span>
              </div>
            </article>
          ))
        ) : (
          <div className="admin-empty-state col-span-full">No brands found.</div>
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

      <Modal title="New Brand" open={modalOpen} onClose={() => setModalOpen(false)} widthClass="max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="admin-form-label">
            Name
            <Controller name="name" control={control} rules={{ required: "Brand name is required" }} render={({ field, fieldState }) => (
              <>
                <input {...field} className="admin-input mt-1" placeholder="Acme" />
                {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
              </>
            )} />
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
              Feature brand
              <Controller name="isFeature" control={control} render={({ field }) => (
                <select value={field.value ? 'true' : 'false'} onChange={(event) => field.onChange(event.target.value === 'true')} className="admin-select mt-1">
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              )} />
            </label>
          </div>

          <label className="admin-form-label">
            Logo
            <Controller name="logo" control={control} render={({ field }) => (
              <input type="file" accept="image/*" className="admin-input mt-1" onChange={(event) => field.onChange(event.target.files)} />
            )} />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { reset(defaultValues); setModalOpen(false); }} className="admin-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="admin-btn-primary">
              {submitting ? 'Saving...' : 'Save Brand'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminBrandsPage;
