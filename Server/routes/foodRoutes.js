import express from "express";
import {
  addFood,
  getFoods,
  getFoodById, // ✅ Added this import
  updateFood,
  deleteFood,
} from "../controllers/foodController.js";

// ✅ Import middleware
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getFoods);
router.get("/:id", getFoodById); // ✅ Fixed route path

// Admin routes
router.post("/add", protect, isAdmin, addFood);
router.put("/:id", protect, isAdmin, updateFood);
router.delete("/:id", protect, isAdmin, deleteFood);

export default router;