import React from "react";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import HomePage from "../../pages/HomePage";
import ProductCatalogPage from "../../pages/ProductCatalogPage";
import RegisterPage from "../auth/RegisterPage";
import LoginPage from "../auth/LoginPage";
import ForgetPasswordPage from "../auth/ForgetPasswordPage";
import TestPage from "../test/TestPage";
import AdminDashboardPage from "../../pages/AdminDashboardPage";
import AdminProductsPage from "../../pages/AdminProductsPage";
import AdminCategoriesPage from "../../pages/AdminCategoriesPage";
import AdminBrandsPage from "../../pages/AdminBrandsPage";
import AdminUsersPage from "../../pages/AdminUsersPage";
import AdminLayoutPage from "../../pages/layouts/AdminLayoutPage";
import PrivateRoute from "../auth/PrivateRoute";
import UserDashboardPage from "../../pages/UserDashboardPage";
import UserProductsPage from "../../pages/UserProductsPage";
import UserCartPage from "../../pages/UserCartPage";
import UserPaymentPage from "../../pages/UserPaymentPage";
import UserOrdersPage from "../../pages/UserOrdersPage";
import UserSettingsPage from "../../pages/UserSettingsPage";
import UserLayoutPage from "../../pages/layouts/UserLayoutPage";
import ActivateAccount from "../auth/ActivateAccount";

const router = createBrowserRouter([
  { path: "/", element: <HomePage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/forget-password", element: <ForgetPasswordPage /> },
  { path: "/test/:slug", element: <TestPage /> },
  { path: "/products", element: <ProductCatalogPage /> },
  {
    path: "/dashboard",
    element: <Navigate to="/user/dashboard" replace />,
  },
  {
    path: "/user",
    element: (
      <PrivateRoute allowedRoles={["customer"]}>
        <UserLayoutPage />
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/user/dashboard" replace /> },
      { path: "dashboard", element: <UserDashboardPage /> },
      { path: "products", element: <UserProductsPage /> },
      { path: "cart", element: <UserCartPage /> },
      { path: "payment", element: <UserPaymentPage /> },
      { path: "orders", element: <UserOrdersPage /> },
      { path: "settings", element: <UserSettingsPage /> },
    ],
  },
  {
    path: "/activate",
    element: <ActivateAccount />,
  },
  {
    path: "/admin",
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: "/admin/dashboard",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <AdminLayoutPage>
          <AdminDashboardPage />
        </AdminLayoutPage>
      </PrivateRoute>
    ),
  },
  {
    path: "/admin/products",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <AdminLayoutPage>
          <AdminProductsPage />
        </AdminLayoutPage>
      </PrivateRoute>
    ),
  },
  {
    path: "/admin/categories",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <AdminLayoutPage>
          <AdminCategoriesPage />
        </AdminLayoutPage>
      </PrivateRoute>
    ),
  },
  {
    path: "/admin/brands",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <AdminLayoutPage>
          <AdminBrandsPage />
        </AdminLayoutPage>
      </PrivateRoute>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <AdminLayoutPage>
          <AdminUsersPage />
        </AdminLayoutPage>
      </PrivateRoute>
    ),
  },
]);


const RouterConfig: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default RouterConfig;
