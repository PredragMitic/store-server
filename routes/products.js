// routes/products.js
const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

// ── GET /api/products ─────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice, inStock } = req.query;

    const where = {};
    if (category && category !== "all") where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    if (inStock === "true") where.inStock = true;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    let orderBy = { id: "asc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    if (sort === "price-desc") orderBy = { price: "desc" };
    if (sort === "rating") orderBy = { rating: "desc" };
    if (sort === "newest") orderBy = { createdAt: "desc" };

    const products = await prisma.product.findMany({ where, orderBy });
    res.json({ count: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// ── GET /api/products/categories ─────────────────────────────────────────────
router.get("/categories", async (_req, res) => {
  try {
    const rows = await prisma.product.findMany({
      select: { category: true },
      distinct: ["category"],
      orderBy: { category: "asc" },
    });
    res.json({ categories: ["all", ...rows.map((r) => r.category)] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// ── GET /api/products/:id ─────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid product ID" });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: "Product not found" });

    const related = await prisma.product.findMany({
      where: { category: product.category, id: { not: id } },
      take: 4,
      orderBy: { rating: "desc" },
    });

    res.json({ product, related });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// ── POST /api/products ─────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      oldPrice,
      category,
      image,
      emoji,
      badge,
      inStock,
      stock,
      deliveryDays,
      details,
      rating,
      reviews,
    } = req.body;

    console.log("Creating product:", req.body);

    if (!name || !price || !category || !deliveryDays) {
      return res.status(400).json({
        error: "Name, price, category, and deliveryDays are required",
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || "",
        price: Number(price),
        oldPrice: oldPrice ? Number(oldPrice) : null,
        category,
        emoji: emoji || "📦",
        badge: badge || "",
        inStock: inStock ?? true,
        stock: stock ?? 0,
        deliveryDays,
        details: details || [],
        rating: rating ? Number(rating) : 0,
        reviews: reviews ?? 0,
      },
    });

    res.status(201).json({ message: "Product created", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create product" });
  }
});

// ── DELETE /api/products/:id ─────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid product ID" });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: "Product not found" });

    await prisma.product.delete({ where: { id } });

    res.json({ message: "Product deleted", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

module.exports = router;
