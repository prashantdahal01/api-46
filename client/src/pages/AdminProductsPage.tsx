import React from "react";
import { useForm, Controller } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import Modal from "../components/common/Modal";
import { catalogApi } from "../lib/api/catalog";
import type { Brand, Category, Pagination, Product } from "../types/api";
import { formatMoney, formatDate } from "../utilities/formatter";

interface ProductFormValues {
  name: string;
  price: number;
  discount: number;
  description: string;
  category: string[];
  brand: string;
  stock: number;
  sku: string;
  status: "active" | "inactive";
  isFeature: boolean;
  images?: FileList | null;
}

const defaultValues: ProductFormValues = {
  name: "",
  price: 100,
  discount: 0,
  description: "",
  category: [],
  brand: "",
  stock: 0,
  sku: "",
  status: "inactive",
  isFeature: false,
  images: null,
};

const getStatusClass = (status?: string) => {
  if (status === "active") {
    return "admin-badge admin-badge-active";
  }
  return "admin-badge admin-badge-inactive";
};

const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [pagination, setPagination] = React.useState<Pagination | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [query, setQuery] = React.useState({ page: 1, limit: 10 });
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [brands, setBrands] = React.useState<Brand[]>([]);

  const { control, handleSubmit, reset } = useForm<ProductFormValues>({ defaultValues });

  const fetchLookups = React.useCallback(async () => {
    try {
      const [categoryRes, brandRes] = await Promise.all([
        catalogApi.getAdminCategories({ limit: 100 }),
        catalogApi.getAdminBrands({ limit: 100 }),
      ]);
      setCategories(categoryRes.data ?? []);
      setBrands(brandRes.data ?? []);
    } catch (error) {
      console.error("Failed to load lookup data", error);
      toast.error("Unable to fetch categories or brands");
    }
  }, []);

  const fetchProducts = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getAdminProducts(query);
      setProducts(response.data ?? []);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Failed to load products", error);
      toast.error("Unable to fetch products");
    } finally {
      setLoading(false);
    }
  }, [query]);

  React.useEffect(() => {
    fetchLookups();
  }, [fetchLookups]);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const onSubmit = async (values: ProductFormValues) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("price", String(values.price));
      formData.append("discount", String(values.discount));
      formData.append("description", values.description);
      values.category.forEach((categoryId) => formData.append("category", categoryId));
      if (values.brand) {
        formData.append("brand", values.brand);
      }
      formData.append("stock", String(values.stock));
      formData.append("sku", values.sku);
      formData.append("status", values.status);
      formData.append("isFeature", String(values.isFeature));

      if (values.images?.length) {
        Array.from(values.images).forEach((image) => formData.append("image", image));
      }

      await catalogApi.createProduct(formData);
      toast.success("Product created successfully");
      setModalOpen(false);
      reset(defaultValues);
      fetchProducts();
    } catch (error) {
      console.error("Product creation failed", error);
      toast.error("Unable to create product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await catalogApi.deleteProduct(productId);
      toast.success("Product deleted");
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product", error);
      toast.error("Unable to delete product");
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
          <p className="admin-page-eyebrow">Inventory</p>
          <h1 className="admin-page-title">Products</h1>
          <p className="admin-page-subtitle">Manage products synced from the backend service.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="admin-btn-primary">
          <Plus size={16} />
          Add Product
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="admin-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Total products</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">{pagination?.total ?? products.length}</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Active</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">{products.filter((item) => item.status === 'active').length}</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">Featured</p>
          <p className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">{products.filter((item) => item.isFeature).length}</p>
        </div>
      </section>

      <section className="admin-table-card">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Price</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    Loading products...
                  </td>
                </tr>
              ) : products.length ? (
                products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div>
                        <strong>{product.name}</strong>
                        <div className="mt-1 text-xs text-[var(--text-muted)]">{product.description?.slice(0, 48) ?? 'No description yet'}</div>
                      </div>
                    </td>
                    <td>{product.sku}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span className={getStatusClass(product.status)}>{product.status}</span>
                    </td>
                    <td>
                      <strong>{formatMoney(product.afterDiscount ?? product.price)}</strong>
                    </td>
                    <td>{formatDate(product.createdAt)}</td>
                    <td className="text-right">
                      <button onClick={() => handleDelete(product._id)} className="admin-btn-danger">
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>
                    <div className="admin-empty-state">No products found.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {pagination && (
        <div className="admin-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
          <span className="text-[var(--text-secondary)]">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="admin-pagination">
            <button onClick={() => changePage('prev')} disabled={!canGoPrev}>
              Previous
            </button>
            <button onClick={() => changePage('next')} disabled={!canGoNext}>
              Next
            </button>
          </div>
        </div>
      )}

      <Modal title="Add Product" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="admin-form-label">
              Name
              <Controller
                name="name"
                control={control}
                rules={{ required: "Name is required" }}
                render={({ field, fieldState }) => (
                  <>
                    <input {...field} className="admin-input mt-1" placeholder="Product name" />
                    {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
                  </>
                )}
              />
            </label>
            <label className="admin-form-label">
              SKU
              <Controller
                name="sku"
                control={control}
                rules={{ required: "SKU is required" }}
                render={({ field, fieldState }) => (
                  <>
                    <input {...field} className="admin-input mt-1" placeholder="SKU-001" />
                    {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
                  </>
                )}
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="admin-form-label">
              Price (NPR)
              <Controller name="price" control={control} render={({ field }) => <input {...field} type="number" min={100} className="admin-input mt-1" />} />
            </label>
            <label className="admin-form-label">
              Discount %
              <Controller name="discount" control={control} render={({ field }) => <input {...field} type="number" min={0} max={85} className="admin-input mt-1" />} />
            </label>
            <label className="admin-form-label">
              Stock
              <Controller name="stock" control={control} render={({ field }) => <input {...field} type="number" min={0} className="admin-input mt-1" />} />
            </label>
          </div>

          <label className="admin-form-label">
            Description
            <Controller
              name="description"
              control={control}
              rules={{ required: "Description is required" }}
              render={({ field, fieldState }) => (
                <>
                  <textarea {...field} rows={3} className="admin-textarea mt-1" />
                  {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
                </>
              )}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="admin-form-label">
              Categories
              <Controller
                name="category"
                control={control}
                rules={{ required: "Select at least one category" }}
                render={({ field, fieldState }) => (
                  <>
                    <select
                      multiple
                      value={field.value}
                      onChange={(event) => {
                        const selected = Array.from(event.target.selectedOptions).map((option) => option.value);
                        field.onChange(selected);
                      }}
                      className="admin-select mt-1 min-h-[120px]"
                    >
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {fieldState.error && <span className="admin-form-error">{fieldState.error.message}</span>}
                  </>
                )}
              />
            </label>

            <label className="admin-form-label">
              Brand
              <Controller name="brand" control={control} render={({ field }) => (
                <select {...field} className="admin-select mt-1">
                  <option value="">Select brand</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              )} />
            </label>
          </div>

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
              Feature product
              <Controller name="isFeature" control={control} render={({ field }) => (
                <select value={field.value ? 'true' : 'false'} onChange={(event) => field.onChange(event.target.value === 'true')} className="admin-select mt-1">
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              )} />
            </label>
          </div>

          <label className="admin-form-label">
            Product images
            <Controller name="images" control={control} render={({ field }) => (
              <input type="file" multiple accept="image/*" className="admin-input mt-1" onChange={(event) => field.onChange(event.target.files)} />
            )} />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { reset(defaultValues); setModalOpen(false); }} className="admin-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="admin-btn-primary">
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminProductsPage;
