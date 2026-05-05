// server.js — Premi Store Backend
const express = require("express");
const cors    = require("cors");

const productsRouter = require("./routes/products");
const cartRouter     = require("./routes/cart");
const ordersRouter   = require("./routes/orders");

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"], // Vite + CRA defaults
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "x-session-id"],
}));
app.use(express.json());

// Simple request logger
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method}  ${req.url}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/products", productsRouter);
app.use("/api/cart",     cartRouter);
app.use("/api/orders",   ordersRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    status:    "ok",
    service:   "Premi Store API",
    version:   "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🛍️  Premi Store API running on http://localhost:${PORT}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET    /api/health`);
  console.log(`  GET    /api/products`);
  console.log(`  GET    /api/products/categories`);
  console.log(`  GET    /api/products/:id`);
  console.log(`  GET    /api/cart`);
  console.log(`  POST   /api/cart/items`);
  console.log(`  PATCH  /api/cart/items/:productId`);
  console.log(`  DELETE /api/cart/items/:productId`);
  console.log(`  DELETE /api/cart`);
  console.log(`  POST   /api/orders`);
  console.log(`  GET    /api/orders`);
  console.log(`  GET    /api/orders/:id`);
  console.log(`  PATCH  /api/orders/:id/cancel\n`);
});
