import axios from "axios";

// Create Axios instance
const API = axios.create({
  baseURL: "http://localhost:5000/api/categories",
});

// Attach token
const getAuthConfig = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

//  Get all categories (public)
export const getCategories = async () => {
  try {
    const res = await API.get("/");
    return res;
  } catch (error) {
    console.error("Fetch categories error:", error);
    throw error;
  }
};

//  Add category (admin)
export const addCategory = async (data) => {
  try {
    const res = await API.post("/add", data, getAuthConfig());
    return res;
  } catch (error) {
    console.error("Add category error:", error);
    throw error;
  }
};

//  Delete category (admin)
export const deleteCategory = async (id) => {
  try {
    const res = await API.delete(`/${id}`, getAuthConfig());
    return res;
  } catch (error) {
    console.error("Delete category error:", error);
    throw error;
  }
};