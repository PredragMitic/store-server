// prisma/seed.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const products = [
  {
    name: "Linen Throw Blanket", category: "home", price: 89, oldPrice: null,
    rating: 4.8, reviews: 142, emoji: "🛋️", badge: "new", inStock: true, stock: 24, deliveryDays: "3–5",
    description: "Wrap yourself in the understated luxury of this 100% stonewashed linen throw. Naturally temperature-regulating and irresistibly soft, it gets better with every wash. Perfect draped over a sofa or folded at the foot of a bed.",
    details: ["100% stonewashed linen", "140 × 180 cm", "Machine washable", "Available in 4 natural tones", "OEKO-TEX certified"],
  },
  {
    name: "Ceramic Pour-Over Set", category: "kitchen", price: 64, oldPrice: 79,
    rating: 4.9, reviews: 87, emoji: "☕", badge: "sale", inStock: true, stock: 12, deliveryDays: "2–4",
    description: "Elevate your morning ritual with this hand-thrown ceramic pour-over set. The thick-walled carafe retains heat beautifully while the stainless steel filter eliminates the need for paper.",
    details: ["Hand-thrown stoneware", "Capacity: 600ml", "Permanent stainless filter included", "Dishwasher safe", "Each piece is unique"],
  },
  {
    name: "Beeswax Candle Trio", category: "lifestyle", price: 38, oldPrice: null,
    rating: 4.7, reviews: 203, emoji: "🕯️", badge: "", inStock: true, stock: 50, deliveryDays: "2–4",
    description: "Three hand-poured beeswax pillar candles that fill any room with a warm, honey-like glow and a subtle natural scent. Free from paraffin and synthetic fragrances.",
    details: ["100% pure beeswax", "Burn time: 40h each", "Cotton lead-free wick", "Heights: 8cm, 12cm, 16cm", "Unscented"],
  },
  {
    name: "Herb Garden Starter Kit", category: "garden", price: 42, oldPrice: null,
    rating: 4.6, reviews: 59, emoji: "🌿", badge: "new", inStock: true, stock: 18, deliveryDays: "3–5",
    description: "Everything you need to grow fresh herbs on a windowsill. Six terracotta pots, organic seed mixes for basil, thyme, rosemary, mint, chives and parsley, plus a hand-printed care guide.",
    details: ["6 terracotta pots (8cm)", "Organic heirloom seeds", "Peat-free growing medium", "Hand-printed care guide", "Grows indoors year-round"],
  },
  {
    name: "Walnut Cutting Board", category: "kitchen", price: 75, oldPrice: null,
    rating: 4.9, reviews: 311, emoji: "🪵", badge: "", inStock: true, stock: 8, deliveryDays: "4–6",
    description: "Milled from a single piece of American black walnut, this end-grain cutting board is as beautiful as it is durable.",
    details: ["American black walnut", "38 × 25 × 4 cm", "End-grain construction", "Food-safe mineral oil finish", "Hand wash recommended"],
  },
  {
    name: "Merino Wool Scarf", category: "lifestyle", price: 98, oldPrice: null,
    rating: 4.8, reviews: 76, emoji: "🧣", badge: "", inStock: true, stock: 30, deliveryDays: "2–4",
    description: "Spun from extra-fine 17.5-micron merino, this scarf is cloud-soft against even sensitive skin. Generously proportioned for wrapping or draping.",
    details: ["100% extra-fine merino wool", "200 × 60 cm", "Hand wash cold", "Mulesing-free certified", "6 colourways"],
  },
  {
    name: "Stoneware Mug Set", category: "kitchen", price: 52, oldPrice: null,
    rating: 4.7, reviews: 128, emoji: "🍵", badge: "new", inStock: true, stock: 22, deliveryDays: "3–5",
    description: "A set of four hand-dipped stoneware mugs, each with a subtly different glaze finish. Substantial enough to cradle both hands around.",
    details: ["Set of 4 mugs", "300ml capacity each", "Reactive glaze — each unique", "Microwave & dishwasher safe", "Stackable design"],
  },
  {
    name: "Wicker Storage Basket", category: "home", price: 47, oldPrice: 59,
    rating: 4.5, reviews: 94, emoji: "🧺", badge: "sale", inStock: false, stock: 0, deliveryDays: "5–7",
    description: "Handwoven by artisans in Portugal from sustainably harvested willow, this generously sized basket brings warmth and texture to any room.",
    details: ["Sustainably harvested willow", "45 × 35 × 30 cm", "Handwoven in Portugal", "Removable cotton liner included", "Fair trade certified"],
  },
  {
    name: "Pressed Flower Frame", category: "home", price: 34, oldPrice: null,
    rating: 4.6, reviews: 67, emoji: "🖼️", badge: "", inStock: true, stock: 15, deliveryDays: "2–4",
    description: "A gallery-quality oak frame with a deep rebate, designed to showcase your own pressed botanicals or our curated wildflower collection.",
    details: ["Solid oak frame", "A4 / 21 × 29.7 cm", "Anti-reflective glass", "Linen mount included", "Wall fixings included"],
  },
  {
    name: "Seed Packet Collection", category: "garden", price: 28, oldPrice: null,
    rating: 4.8, reviews: 189, emoji: "🌸", badge: "new", inStock: true, stock: 60, deliveryDays: "2–3",
    description: "Twelve envelopes of open-pollinated, heirloom flower seeds — chosen for their cutting-garden charm and ease of growing.",
    details: ["12 heirloom varieties", "Hand-illustrated packets", "Open-pollinated seeds", "Full sowing instructions", "Suitable for beginners"],
  },
  {
    name: "Natural Soap Bundle", category: "lifestyle", price: 45, oldPrice: null,
    rating: 4.9, reviews: 243, emoji: "🧼", badge: "", inStock: true, stock: 40, deliveryDays: "2–4",
    description: "Five cold-process soaps, each scented with a single pure essential oil: lavender, cedarwood, bergamot, rose and unscented.",
    details: ["Set of 5 bars, 100g each", "Cold-process method", "Organic shea & coconut base", "Essential oil scented", "Palm oil free, vegan"],
  },
  {
    name: "Copper Watering Can", category: "garden", price: 68, oldPrice: null,
    rating: 4.7, reviews: 53, emoji: "🪴", badge: "", inStock: true, stock: 7, deliveryDays: "5–7",
    description: "Formed from a single sheet of food-grade copper, this heirloom-quality watering can develops a unique patina over time.",
    details: ["Solid copper construction", "1.5 litre capacity", "Removable brass rose head", "Develops natural patina", "Handmade in England"],
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data in correct order
  await prisma.shippingAddress.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();

  // Insert products
  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log(`✅ Seeded ${products.length} products`);
  console.log("🎉 Database ready!");
}

main()
  .catch(e => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
