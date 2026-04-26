import Cart from "../models/cart.js";

// ----------------------------
// ADD TO CART
// ----------------------------
export const addToCart = async (req, res) => {
  try {
    const { foodId, quantity } = req.body;

    let cart = await Cart.findOne({ user: req.user._id });

    // If no cart, create new
    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [{ food: foodId, quantity }],
      });
    } else {
      // Check if item exists
      const itemIndex = cart.items.findIndex(
        (item) => item.food.toString() === foodId
      );

      if (itemIndex > -1) {
        // Update quantity
        cart.items[itemIndex].quantity += quantity;
      } else {
        // Add new item
        cart.items.push({ food: foodId, quantity });
      }

      await cart.save();
    }

    res.json({
      message: "Item added to cart",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error adding to cart",
      error: error.message,
    });
  }
};

// ----------------------------
// GET CART
// ----------------------------
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.food"
    );

    res.json({ cart });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching cart",
      error: error.message,
    });
  }
};

// ----------------------------
// REMOVE FROM CART (FULLY FIXED)
// ----------------------------
export const removeFromCart = async (req, res) => {
  try {
    const { foodId } = req.body;

    console.log("REQ BODY:", req.body);

    // Validate foodId
    if (!foodId) {
      return res.status(400).json({ message: "foodId is required" });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const initialLength = cart.items.length;

    // Remove item
    cart.items = cart.items.filter(
      (item) => item.food.toString() !== foodId.toString()
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    await cart.save();

    res.json({
      message: "Item removed successfully",
      cart,
    });
  } catch (error) {
    console.error("REMOVE ERROR:", error);
    res.status(500).json({
      message: "Error removing item",
      error: error.message,
    });
  }
};

// ----------------------------
// CLEAR CART
// ----------------------------
export const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id });

    res.json({ message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({
      message: "Error clearing cart",
      error: error.message,
    });
  }
};

// ----------------------------
// UPDATE CART ITEM QUANTITY
// ----------------------------
export const updateCartItem = async (req, res) => {
  try {
    const { foodId, quantity } = req.body;

    if (!foodId) {
      return res.status(400).json({ message: "foodId is required" });
    }

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (i) => i.food.toString() === foodId.toString()
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = quantity;

    await cart.save();

    res.json({ message: "Cart updated", cart });
  } catch (error) {
    res.status(500).json({
      message: "Error updating cart",
      error: error.message,
    });
  }
};