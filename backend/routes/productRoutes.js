const express = require("express");
const Product = require("../models/product");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * GET ALL PRODUCTS (Public)
 */
router.get("/", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

/**
 * CREATE PRODUCT (Admin only)
 */
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  const { name, price, image } = req.body;

  const product = new Product({ name, price, image });
  await product.save();

  res.status(201).json(product);
});

/**
 * UPDATE PRODUCT (Admin only)
 */
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(product);
});

/**
 * DELETE PRODUCT (Admin only)
 */
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Product deleted" });
});

module.exports = router;
