// routes/orders.js
const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

function getEstimatedDelivery() {
  const date = new Date();
  let businessDays = 0;
  while (businessDays < 5) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) businessDays++;
  }
  return date.toISOString().split("T")[0];
}

// ── POST /api/orders ──────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId)
      return res.status(400).json({ error: "Missing x-session-id header" });

    const { shipping } = req.body;
    if (!shipping)
      return res
        .status(400)
        .json({ error: "Shipping information is required" });

    const { name, email, address, city, postcode, country } = shipping;
    if (!name || !email || !address || !city || !postcode || !country) {
      return res
        .status(400)
        .json({
          error:
            "All shipping fields are required: name, email, address, city, postcode, country",
        });
    }

    // Get cart with items
    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Build order items
    const orderItems = cart.items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      emoji: item.product.emoji,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity,
    }));

    const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
    const shippingCost = subtotal >= 75 ? 0 : 8.99;
    const total = subtotal + shippingCost;

    // Create order with nested shipping address and items in one transaction
    const order = await prisma.order.create({
      data: {
        sessionId,
        subtotal: Math.round(subtotal * 100) / 100,
        shippingCost: Math.round(shippingCost * 100) / 100,
        total: Math.round(total * 100) / 100,
        estimatedDelivery: getEstimatedDelivery(),
        shipping: { create: { name, email, address, city, postcode, country } },
        items: { create: orderItems },
      },
      include: { shipping: true, items: true },
    });

    // Clear the cart
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to place order" });
  }
});

// ── GET /api/orders ───────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId)
      return res.status(400).json({ error: "Missing x-session-id header" });

    const orders = await prisma.order.findMany({
      where: { sessionId },
      include: { shipping: true, items: true },
      orderBy: { createdAt: "desc" },
    });

    res.json({ count: orders.length, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// ── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId)
      return res.status(400).json({ error: "Missing x-session-id header" });

    const order = await prisma.order.findFirst({
      where: { id: req.params.id, sessionId },
      include: { shipping: true, items: true },
    });

    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json({ order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

// ── PATCH /api/orders/:id/cancel ─────────────────────────────────────────────
router.patch("/:id/cancel", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"];
    if (!sessionId)
      return res.status(400).json({ error: "Missing x-session-id header" });

    const order = await prisma.order.findFirst({
      where: { id: req.params.id, sessionId },
    });

    if (!order) return res.status(404).json({ error: "Order not found" });
    if (["SHIPPED", "DELIVERED"].includes(order.status)) {
      return res
        .status(400)
        .json({ error: `Cannot cancel an order with status: ${order.status}` });
    }

    const updated = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: "CANCELLED" },
      include: { shipping: true, items: true },
    });

    res.json({ message: "Order cancelled", order: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to cancel order" });
  }
});

module.exports = router;
