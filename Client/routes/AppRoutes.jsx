import { Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import HomePage from "../pages/HomePage";
import CartPage from "../pages/CartPage";
import OrderHistoryPage from "../pages/OrderHistoryPage";
import ProfilePage from "../pages/ProfilePage";

import AdminRoute from "./AdminRoute";

// Admin Pages
import ManageOrders from "../admin/ManageOrders";
import ManageFoods from "../admin/ManageFoods";
import Dashboard from "../admin/Dashboard";
import ManageUsers from "../admin/ManageUsers";
import ManageCategories from "../admin/ManageCategories";
import AdminLogin from "../admin/AdminLogin";
import MenuPage from "../pages/MenuPage";
import FoodDetailPage from "../pages/FoodDetailPage";
import CheckoutPage from "../pages/CheckoutPage";

const AppRoutes = () => {
  return (
    <Routes>
      {/* USER ROUTES */}
      <Route path="/" element={<Navigate to="/home" />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/orders" element={<OrderHistoryPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/food/:id" element={<FoodDetailPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      

      {/* ADMIN ROUTES */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <Dashboard />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/orders"
        element={
          <AdminRoute>
            <ManageOrders />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/foods"
        element={
          <AdminRoute>
            <ManageFoods />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <ManageUsers />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/categories"
        element={
          <AdminRoute>
            <ManageCategories />
          </AdminRoute>
        }
      />
      <Route path="/admin/login" element={<AdminLogin />} />
    </Routes>
  );
};

export default AppRoutes;
