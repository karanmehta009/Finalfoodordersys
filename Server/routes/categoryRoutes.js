import express from "express";
import {
  addCategory,
  getCategories,
  deleteCategory,
} from "../controllers/categoryController.js";

//  Import protect & isAdmin middleware
import { protect, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add category (admin only)
router.post("/add", protect, isAdmin, addCategory);

// Delete category (admin only)
router.delete("/:id", protect, isAdmin, deleteCategory);


// Get all categories (public)
router.get("/", getCategories);

export default router;
