import { getRequest } from "../../components/config/axios.config";
import type { PaginatedResponse, Order } from "../../types/api";

export const orderApi = {
  getOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    getRequest<PaginatedResponse<Order>>("order", { params }),
};
