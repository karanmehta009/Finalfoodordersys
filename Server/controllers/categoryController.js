import Category from "../models/Category.js";

// Add category (admin)
export const addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if category already exists
    const exists = await Category.findOne({ name });
    if (exists)
      return res.status(400).json({ message: "Category already exists" });

    // Create category if not exists
    const category = await Category.create({ name });
    res
      .status(201)
      .json({ message: "Category created successfully", category });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating Category", error: error.message });
  }
};

// Get all categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }); // fixed
    res.json({ categories }); // fixed
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching Categories", error: error.message });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};