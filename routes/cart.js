// routes/cart.js
const express = require("express");
const router  = express.Router();
const prisma  = require("../lib/prisma");

// Helper — enrich cart with product details + compute totals
async function enrichCart(cart) {
  const items = await Promise.all(
    cart.items.map(async (item) => {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) return null;
      return {
        productId: product.id,
        name:      product.name,
        emoji:     product.emoji,
        category:  product.category,
        price:     product.price,
        quantity:  item.quantity,
        subtotal:  product.price * item.quantity,
        inStock:   product.inStock,
      };
    })
  );

  const validItems   = items.filter(Boolean);
  const subtotal     = validItems.reduce((sum, i) => sum + i.subtotal, 0);
  const shippingFree = subtotal >= 75;
  const shipping     = shippingFree ? 0 : 8.99;
  const total        = subtotal + shipping;

  return {
    items:        validItems,
    itemCount:    validItems.reduce((sum, i) => sum + i.quantity, 0),
    subtotal:     Math.round(subtotal * 100) / 100,
    shipping:     Math.round(shipping * 100) / 100,
    shippingFree,
    total:        Math.round(total * 100) / 100,
  };
}

// Helper — get or create cart for session
async function getOrCreateCart(sessionId) {
  let cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });
  if (!cart) {
    cart = await prisma.cart.create({
      data: { sessionId },
      include: { items: true },
    });
  }
  return cart;
}

// ── GET /api/cart ─────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId) return res.status(400).json({ error: "Missing x-session-id header" });

    const cart = await getOrCreateCart(sessionId);
    res.json(await enrichCart(cart));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

// ── POST /api/cart/items ──────────────────────────────────────────────────────
router.post("/items", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId) return res.status(400).json({ error: "Missing x-session-id header" });

    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: "productId is required" });

    const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
    if (!product)     return res.status(404).json({ error: "Product not found" });
    if (!product.inStock) return res.status(400).json({ error: "Product is out of stock" });

    const cart = await getOrCreateCart(sessionId);

    // Upsert cart item
    await prisma.cartItem.upsert({
      where:  { cartId_productId: { cartId: cart.id, productId: Number(productId) } },
      update: { quantity: { increment: Number(quantity) } },
      create: { cartId: cart.id, productId: Number(productId), quantity: Number(quantity) },
    });

    const updated = await prisma.cart.findUnique({
      where: { sessionId }, include: { items: true },
    });
    res.status(201).json(await enrichCart(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add item to cart" });
  }
});

// ── PATCH /api/cart/items/:productId ─────────────────────────────────────────
router.patch("/items/:productId", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId) return res.status(400).json({ error: "Missing x-session-id header" });

    const { quantity } = req.body;
    if (quantity === undefined) return res.status(400).json({ error: "quantity is required" });

    const cart = await getOrCreateCart(sessionId);
    const productId = Number(req.params.productId);

    if (Number(quantity) <= 0) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, productId },
      });
    } else {
      await prisma.cartItem.updateMany({
        where: { cartId: cart.id, productId },
        data:  { quantity: Number(quantity) },
      });
    }

    const updated = await prisma.cart.findUnique({
      where: { sessionId }, include: { items: true },
    });
    res.json(await enrichCart(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update cart item" });
  }
});

// ── DELETE /api/cart/items/:productId ─────────────────────────────────────────
router.delete("/items/:productId", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId) return res.status(400).json({ error: "Missing x-session-id header" });

    const cart      = await getOrCreateCart(sessionId);
    const productId = Number(req.params.productId);

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });

    const updated = await prisma.cart.findUnique({
      where: { sessionId }, include: { items: true },
    });
    res.json(await enrichCart(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove cart item" });
  }
});

// ── DELETE /api/cart ──────────────────────────────────────────────────────────
router.delete("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId) return res.status(400).json({ error: "Missing x-session-id header" });

    const cart = await getOrCreateCart(sessionId);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    res.json({ message: "Cart cleared", items: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to clear cart" });
  }
});

module.exports = router;
