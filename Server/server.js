import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import connectDB from "./config/db.js";
import path from "path";

// Routes
import useRoutes from "./routes/useRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

// Middleware
import { errrorHandler } from "./middleware/errorMiddleware.js";

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());  // Allow CORS for frontend communication
app.use(express.json());  // Parse incoming JSON data
app.use(morgan("dev"));  // Logging middleware for dev environment

// API Routes
app.use("/api/user", useRoutes);  // User-related routes
app.use("/api/categories", categoryRoutes);  // Category routes
app.use("/api/food", foodRoutes);  // Food routes
app.use("/api/order", orderRoutes);  // Order-related routes
app.use("/api/cart", cartRoutes);  // Cart-related routes
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));  // Serve uploaded images statically

// Test Route to check if the server is working
app.get("/", (req, res) => {
  res.send("API server is running");
});

// Error handler should come after all routes
app.use(errrorHandler);

// Define the port to use (default is 5000)
const PORT = process.env.PORT || 5000;

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});