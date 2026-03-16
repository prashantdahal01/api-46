import React from "react";
import axios from "axios";
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  USER_STORAGE_KEY,
  getRequest,
  postRequest,
} from "../components/config/axios.config";
import type {
  ApiResponse,
  AuthUser,
  LoginPayload,
  LoginSuccess,
  RegisterPayload,
} from "../types/api";

interface RegisterInput extends RegisterPayload {
  image?: FileList | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthLoading: boolean;
  registerUser: (payload: RegisterInput) => Promise<{ success: boolean; message: string }>;
  login: (
    payload: LoginPayload
  ) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const getStoredUser = (): AuthUser | null => {
  try {
    const cached = localStorage.getItem(USER_STORAGE_KEY);
    return cached ? (JSON.parse(cached) as AuthUser) : null;
  } catch (error) {
    console.warn("Failed to parse cached user", error);
    return null;
  }
};

const extractErrorMessage = (error: unknown, fallback = "Something went wrong") => {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string })?.message ||
      error.message ||
      fallback
    );
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = React.useState<AuthUser | null>(() => getStoredUser());
  const [accessToken, setAccessToken] = React.useState<string | null>(() =>
    localStorage.getItem(ACCESS_TOKEN_KEY)
  );
  const [isAuthLoading, setIsAuthLoading] = React.useState(true);

  const persistSession = React.useCallback((payload: LoginSuccess) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
    if (payload.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
    }
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload.user));
    setAccessToken(payload.accessToken);
    setUser(payload.user);
  }, []);

  const clearSession = React.useCallback(() => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshProfile = React.useCallback(async () => {
    try {
      const response = await getRequest<ApiResponse<AuthUser>>("auth/me");
      if (response?.data) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data));
        setUser(response.data);
      }
    } catch (error) {
      console.error("Failed to refresh profile", error);
      clearSession();
    }
  }, [clearSession]);

  React.useEffect(() => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    refreshProfile().finally(() => setIsAuthLoading(false));
  }, [refreshProfile]);

  React.useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ACCESS_TOKEN_KEY && !event.newValue) {
        setUser(null);
        setAccessToken(null);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const registerUser = React.useCallback(
    async (payload: RegisterInput) => {
      try {
        const formData = new FormData();
        formData.append("name", payload.name);
        formData.append("email", payload.email);
        formData.append("password", payload.password);
        formData.append("confirmPassword", payload.confirmPassword);
        formData.append("role", payload.role || "customer");
        if (payload.address) formData.append("address", payload.address);
        if (payload.phone) formData.append("phone", payload.phone);
        if (payload.gender) formData.append("gender", payload.gender);
        if (payload.image?.[0]) {
          formData.append("image", payload.image[0]);
        }

        const response = await postRequest<ApiResponse<unknown>>("auth/register", formData, {
          file: true,
        });

        return {
          success: true,
          message: response.message || "Registration successful",
        };
      } catch (error) {
        const message = extractErrorMessage(error, "Registration failed");
        return { success: false, message };
      }
    },
    []
  );

  const login = React.useCallback(
    async (payload: LoginPayload) => {
      try {
        const response = await postRequest<ApiResponse<LoginSuccess>>("auth/login", payload);
        if (response?.data) {
          persistSession(response.data);
        }

        return {
          success: true,
          message: response.message || "Login successful",
          user: response.data?.user,
        };
      } catch (error) {
        const message = extractErrorMessage(error, "Invalid email or password");
        return { success: false, message };
      }
    },
    [persistSession]
  );

  const logout = React.useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, accessToken, isAuthLoading, registerUser, login, logout, refreshProfile }),
    [user, accessToken, isAuthLoading, registerUser, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export { AuthProvider, useAuth };
