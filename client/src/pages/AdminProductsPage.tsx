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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">Manage products synced from the backend service.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading products...
                </td>
              </tr>
            ) : products.length ? (
              products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{product.name}</td>
                  <td className="px-4 py-3 text-slate-500">{product.sku}</td>
                  <td className="px-4 py-3 text-slate-500">{product.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.status === "active"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{formatMoney(product.afterDiscount ?? product.price)}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(product.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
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

      <Modal title="Add Product" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Name
              <Controller
                name="name"
                control={control}
                rules={{ required: "Name is required" }}
                render={({ field, fieldState }) => (
                  <>
                    <input
                      {...field}
                      className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="Product name"
                    />
                    {fieldState.error && (
                      <span className="text-xs text-rose-500">{fieldState.error.message}</span>
                    )}
                  </>
                )}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              SKU
              <Controller
                name="sku"
                control={control}
                rules={{ required: "SKU is required" }}
                render={({ field, fieldState }) => (
                  <>
                    <input
                      {...field}
                      className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                      placeholder="SKU-001"
                    />
                    {fieldState.error && (
                      <span className="text-xs text-rose-500">{fieldState.error.message}</span>
                    )}
                  </>
                )}
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Price (NPR)
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="number"
                    min={100}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                  />
                )}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Discount %
              <Controller
                name="discount"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="number"
                    min={0}
                    max={85}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                  />
                )}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Stock
              <Controller
                name="stock"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="number"
                    min={0}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                  />
                )}
              />
            </label>
          </div>

          <label className="flex flex-col text-sm font-medium text-slate-700">
            Description
            <Controller
              name="description"
              control={control}
              rules={{ required: "Description is required" }}
              render={({ field, fieldState }) => (
                <>
                  <textarea
                    {...field}
                    rows={3}
                    className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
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
                      className="mt-1 rounded-xl border border-slate-200 px-3 py-2"
                    >
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {fieldState.error && (
                      <span className="text-xs text-rose-500">{fieldState.error.message}</span>
                    )}
                  </>
                )}
              />
            </label>

            <label className="flex flex-col text-sm font-medium text-slate-700">
              Brand
              <Controller
                name="brand"
                control={control}
                render={({ field }) => (
                  <select {...field} className="mt-1 rounded-xl border border-slate-200 px-3 py-2">
                    <option value="">Select brand</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                )}
              />
            </label>
          </div>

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
              Feature product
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
            Product images
            <Controller
              name="images"
              control={control}
              render={({ field }) => (
                <input
                  type="file"
                  multiple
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
              {submitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminProductsPage;
