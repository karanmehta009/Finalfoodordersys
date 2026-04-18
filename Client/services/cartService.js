import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Add to cart
export const addToCart = (data) => API.post("/cart/add", data);

// Get cart
export const getCart = () =>
  API.get("/cart/", {
    headers: { "Cache-Control": "no-cache" },
  });

// Remove item
export const removeFromCart = (data) =>
  API.delete("/cart/remove", { data });

// Update quantity
export const updateCartItem = (data) =>
  API.patch("/cart/update", data);