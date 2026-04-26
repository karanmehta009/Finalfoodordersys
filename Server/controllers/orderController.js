import Cart from "../models/cart.js";
import Order from "../models/Order.js";


// ✅ Create Order (manual)
export const createOrder = async (req, res) => {
  try {
    const { foods, totalPrice } = req.body;

    const order = await Order.create({
      user: req.user._id,
      foods,
      totalPrice,
    });

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating order",
      error: error.message,
    });
  }
};


// ✅ Get User Orders
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("foods.food")
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching user orders",
      error: error.message,
    });
  }
};


// ✅ Get All Orders (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("foods.food")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching all orders",
      error: error.message,
    });
  }
};


// ✅ Update Order Status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating order",
      error: error.message,
    });
  }
};


// 🔥✅ FIXED: Create Order from Cart (MAIN BUG FIX)
export const createOrderFromCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate("items.food");

    // ❌ No cart
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 🔥 STEP 1: Remove deleted/null foods
    const validItems = cart.items.filter(item => item.food);

    // Save cleaned cart
    cart.items = validItems;
    await cart.save();

    // ❌ If all items were invalid
    if (validItems.length === 0) {
      return res.status(400).json({
        message: "Cart has invalid/deleted items",
      });
    }

    // 🔥 STEP 2: Calculate total safely
    let totalPrice = 0;

    const orderFoods = validItems.map((item) => {
      totalPrice += (item.food?.price || 0) * item.quantity;

      return {
        food: item.food._id,
        quantity: item.quantity,
      };
    });

    // 🔥 STEP 3: Create Order
    const order = await Order.create({
      user: req.user._id,
      foods: orderFoods,
      totalPrice,
    });

    // 🔥 STEP 4: Clear cart
    await Cart.findOneAndDelete({ user: req.user._id });

    res.status(201).json({
      message: "Order placed successfully 🎉",
      order,
    });

  } catch (error) {
    console.error("Create Order Error:", error); // 🔥 debug log

    res.status(500).json({
      message: "Error creating order from cart",
      error: error.message,
    });
  }
};
export const cancelOrder = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findById(orderId);

    if (!order)
      return res.status(404).json({ message: "Order not found" });

    // Check if this user owns the order
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "You are not allowed to cancel this order" });

    // Restrict cancellation
    if (["delivered", "cancelled"].includes(order.status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled now",
      });
    }

    // Update status
    order.status = "cancelled";
    await order.save();

    res.json({
      message: "Order cancelled successfully",
      order,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};