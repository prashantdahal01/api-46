import {
  deleteRequest,
  getRequest,
  postRequest,
} from "../../components/config/axios.config";
import type {
  ApiResponse,
  Brand,
  Category,
  PaginatedResponse,
  Product,
} from "../../types/api";

export interface CatalogQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  isFeature?: boolean;
}

export const catalogApi = {
  getPublicProducts: (params?: CatalogQuery) =>
    getRequest<ApiResponse<Product[]>>("product", { params }),

  getAdminProducts: (params?: CatalogQuery) =>
    getRequest<PaginatedResponse<Product>>("product/all-product", { params }),

  createProduct: (payload: FormData) =>
    postRequest<ApiResponse<Product>>("product", payload, { file: true }),

  deleteProduct: (productId: string) =>
    deleteRequest<ApiResponse<null>>(`product/${productId}`),

  getPublicBrands: () => getRequest<ApiResponse<Brand[]>>("brand/all-list"),

  getAdminBrands: (params?: CatalogQuery) =>
    getRequest<PaginatedResponse<Brand>>("brand", { params }),

  createBrand: (payload: FormData) =>
    postRequest<ApiResponse<Brand>>("brand", payload, { file: true }),

  deleteBrand: (brandId: string) => deleteRequest<ApiResponse<null>>(`brand/${brandId}`),

  getPublicCategories: () => getRequest<ApiResponse<Category[]>>("category/all-list"),

  getAdminCategories: (params?: CatalogQuery) =>
    getRequest<PaginatedResponse<Category>>("category", { params }),

  createCategory: (payload: FormData) =>
    postRequest<ApiResponse<Category>>("category", payload, { file: true }),

  deleteCategory: (categoryId: string) =>
    deleteRequest<ApiResponse<null>>(`category/${categoryId}`),
};
