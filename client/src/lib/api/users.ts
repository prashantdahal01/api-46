import { deleteRequest, getRequest, putRequest } from "../../components/config/axios.config";
import type { ApiResponse, AuthUser } from "../../types/api";

export interface UsersQuery {
  role?: AuthUser["role"];
  status?: "active" | "inactive";
}

export interface UpdateUserPayload {
  role?: AuthUser["role"];
  status?: "active" | "inactive";
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export const userApi = {
  getUsers: (params?: UsersQuery) =>
    getRequest<ApiResponse<AuthUser[]>>("user", { params }),

  updateUser: (userId: string, payload: UpdateUserPayload) =>
    putRequest<ApiResponse<AuthUser>>(`user/${userId}`, payload),

  deleteUser: (userId: string) => deleteRequest<ApiResponse<null>>(`user/${userId}`),
};
