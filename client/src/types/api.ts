export type Identifier = string;

export interface ImageResource {
  publicId?: string;
  url?: string;
  thumbUrl?: string;
}

export interface BaseEntity {
  _id: Identifier;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthUser extends BaseEntity {
  name: string;
  email: string;
  role: "admin" | "seller" | "customer";
  status?: "active" | "inactive";
  address?: string | null;
  phone?: string | null;
  gender?: "male" | "female" | "other" | null;
  image?: ImageResource | string | null;
}

export interface Brand extends BaseEntity {
  name: string;
  slug: string;
  logo?: ImageResource | null;
  isFeature: boolean;
  status: "active" | "inactive";
}

export interface Category extends BaseEntity {
  name: string;
  slug: string;
  icon?: ImageResource | null;
  isFeature: boolean;
  status: "active" | "inactive";
  inMenu?: boolean;
  parentId?: Identifier | null;
}

export interface Product extends BaseEntity {
  name: string;
  slug: string;
  price: number;
  discount: number;
  afterDiscount: number;
  description: string;
  category: Identifier[] | Category[];
  brand?: Identifier | Brand | null;
  isFeature: boolean;
  seller?: Identifier | AuthUser | null;
  stock: number;
  sku: string;
  status: "active" | "inactive";
  images?: ImageResource[];
}

export interface CartProduct extends Product {}

export interface CartItem extends BaseEntity {
  order?: Identifier | Order | null;
  buyer: Identifier | AuthUser;
  product: Identifier | CartProduct;
  quantity: number;
  unitPrice: number;
  subTotal: number;
  deliveryCharge: number;
  total: number;
  status: string;
}

export interface Order extends BaseEntity {
  buyer: Identifier | AuthUser;
  orderCode: string;
  subTotal: number;
  discount: number;
  vat: number;
  total: number;
  status: string;
  isPaid: boolean;
  paymentMethod?: "cod" | "esewa" | "khalti";
  paymentReference?: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  message?: string;
  data: T;
  pagination?: Pagination;
  options?: unknown;
}

export interface ListResponse<T> extends ApiResponse<T[]> {}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginSuccess {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: "customer" | "seller" | "admin";
  address?: string;
  phone?: string;
  gender?: "male" | "female" | "other";
}
