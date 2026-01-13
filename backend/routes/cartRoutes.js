const express = require("express");
const Cart = require("../models/cart");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * ADD TO CART
 */
router.post("/add", authMiddleware, async (req, res) => {
  const { productId, quantity } = req.body;

  let cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    cart = new Cart({
      user: req.user.id,
      items: [{ product: productId, quantity }]
    });
  } else {
    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
  }

  await cart.save();
  res.json(cart);
});

/**
 * GET USER CART
 */
router.get("/", authMiddleware, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
  res.json(cart);
});

/**
 * REMOVE ITEM FROM CART
 */
router.delete("/remove/:productId", authMiddleware, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });

  cart.items = cart.items.filter(
    item => item.product.toString() !== req.params.productId
  );

  await cart.save();
  res.json(cart);
});

module.exports = router;
