const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { authMiddleware } = require("../middleware/authMiddleware");

/**
 * PLACE ORDER
 */
router.post("/place", authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalPrice = 0;
    cart.items.forEach(item => {
      totalPrice += item.product.price * item.quantity;
    });

    const order = new Order({
      user: req.user.id,
      items: cart.items,
      totalPrice
    });

    await order.save();

    // clear cart
    cart.items = [];
    await cart.save();

    res.json({ message: "Order placed successfully", order });
  } catch (error) {
    res.status(500).json({ message: "Order failed" });
  }
});

/**
 * GET USER ORDERS
 */
router.get("/", authMiddleware, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).populate("items.product");
  res.json(orders);
});

module.exports = router;
