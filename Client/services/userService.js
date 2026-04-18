// userService.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Attach token automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Auth
export const registerUser = (data) => API.post("/user/register", data);
export const loginUser = (data) => API.post("/user/login", data);

// Admin operations
export const getAllUsers = () => API.get("/user/");
export const deleteUser = (id) => API.delete(`/user/${id}`);
export const updateUserRole = (id, role) => API.put(`/user/${id}/role`, { role });