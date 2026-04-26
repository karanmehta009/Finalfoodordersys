import { Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import HomePage from "../pages/HomePage";
import CartPage from "../pages/CartPage";
import OrderHistoryPage from "../pages/OrderHistoryPage";
import ProfilePage from "../pages/ProfilePage";
import UserRoute from "./UserRoute";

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
      {/* REDIRECT ROOT */}
      <Route path="/" element={<Navigate to="/home" replace />} />

      {/* PUBLIC ROUTES */}
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* PROTECTED USER ROUTES */}
      
      <Route
        path="/home"
        element={
          <UserRoute>
            <HomePage />
          </UserRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <UserRoute>
            <CartPage />
          </UserRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <UserRoute>
            <OrderHistoryPage />
          </UserRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <UserRoute>
            <ProfilePage />
          </UserRoute>
        }
      />

      <Route
        path="/menu"
        element={
          <UserRoute>
            <MenuPage />
          </UserRoute>
        }
      />

      <Route
        path="/food/:id"
        element={
          <UserRoute>
            <FoodDetailPage />
          </UserRoute>
        }
      />

      <Route
        path="/checkout"
        element={
          <UserRoute>
            <CheckoutPage />
          </UserRoute>
        }
      />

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