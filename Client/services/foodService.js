import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Attach token
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Disable cache
const noCacheHeaders = { headers: { "Cache-Control": "no-cache" } };

// Get all foods
export const getFoods = () => API.get("/food/", noCacheHeaders);

// Add a new food
export const addFood = (foodData) => API.post("/food/add", foodData);

// Update a food
export const updateFood = (id, foodData) => API.put(`/food/${id}`, foodData);

// Delete a food
export const deleteFood = (id) => API.delete(`/food/${id}`);