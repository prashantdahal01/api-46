import { getRequest, postRequest } from "../../components/config/axios.config";
import type { ApiResponse, CartItem, Order, PaginatedResponse } from "../../types/api";

export interface CartPayload {
  product: string;
  quantity: number;
}

export interface PlaceOrderPayload {
  cartIds: string[];
  paymentMethod: "cod" | "esewa" | "khalti";
}

export interface EsewaInitPayload {
  gatewayUrl: string;
  params: Record<string, string>;
}

export interface PlaceOrderResponse {
  order: Order;
  esewa?: EsewaInitPayload;
}

export const cartApi = {
  getCart: (params?: { page?: number; limit?: number }) =>
    getRequest<PaginatedResponse<CartItem>>("cart", { params }),

  addToCart: (payload: CartPayload) =>
    postRequest<ApiResponse<CartItem>>("cart", payload),

  removeFromCart: (payload: CartPayload) =>
    postRequest<ApiResponse<CartItem | null>>("cart/remove", payload),

  placeOrder: (payload: PlaceOrderPayload) =>
    postRequest<ApiResponse<PlaceOrderResponse>>("order/place-order", payload),
};
