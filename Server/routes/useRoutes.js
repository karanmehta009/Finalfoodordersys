// routes/userRoutes.js
import express from "express";
import {
  registerUser,
  loginUser,
  getAllUsers,
  deleteUser,
  updateUserRole,
} from "../controllers/userController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js"; // ✅ import once

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin routes
router.get("/", protect, isAdmin, getAllUsers);
router.delete("/:id", protect, isAdmin, deleteUser);
router.put("/:id/role", protect, isAdmin, updateUserRole);

// Protected route for logged-in user
router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Profile fetched",
    user: req.user, // corrected 'use' -> 'user'
  });
});

export default router;