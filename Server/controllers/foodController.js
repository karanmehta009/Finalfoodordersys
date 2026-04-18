import Food from "../models/Food.js";

// ADD FOOD
export const addFood = async (req, res) => {
  try {
    const { name, price, category, image } = req.body;

    let imageUrl = "";

    // If file uploaded → use uploaded image
    if (req.file) {
      imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }
    // If only image URL given → use URL
    else if (image) {
      imageUrl = image;
    }

    const food = await Food.create({
      name,
      price,
      category,
      image: imageUrl,
    });

    res.status(201).json({
      message: "Food Added Successfully",
      food,
    });
  } catch (error) {
    console.error("Add Food Error:", error);
    res.status(500).json({
      message: "Error Adding Food",
      error: error.message,
    });
  }
};

// GET ALL FOODS
export const getFoods = async (req, res) => {
  try {
    const foods = await Food.find().populate("category");
    res.json({ foods });
  } catch (error) {
    console.error("Get Foods Error:", error);
    res.status(500).json({
      message: "Error fetching foods",
      error: error.message,
    });
  }
};

// DELETE FOOD
export const deleteFood = async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ message: "Food deleted" });
  } catch (error) {
    console.error("Delete Food Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// UPDATE FOOD
export const updateFood = async (req, res) => {
  try {
    const { image } = req.body;
    let updateData = { ...req.body };

    // If new file uploaded → replace
    if (req.file) {
      updateData.image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }
    // If image URL sent → update with URL
    else if (image) {
      updateData.image = image;
    }

    const food = await Food.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    res.json({ message: "Food updated", food });
  } catch (error) {
    console.error("Update Food Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE FOOD
export const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate("category");
    res.json({ food });
  } catch (error) {
    console.error("Get Food Error:", error);
    res.status(500).json({ message: error.message });
  }
};