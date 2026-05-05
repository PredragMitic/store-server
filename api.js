// src/api.js — Premi Store API client
// Drop this in your React src/ folder and import wherever needed

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// Generate or retrieve a session ID (persisted in localStorage)
function getSessionId() {
  let id = localStorage.getItem("premi_session");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("premi_session", id);
  }
  return id;
}

// Base fetch wrapper with session header + error handling
async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-session-id": getSessionId(),
      ...(options.headers || {}),
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "API error");
  return data;
}

// ── Products ──────────────────────────────────────────────────────────────────

export const productsApi = {
  // getAll({ category, search, sort, minPrice, maxPrice, inStock })
  getAll: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    return request(`/products${qs ? `?${qs}` : ""}`);
  },

  // getById(id) → { product, related }
  getById: (id) => request(`/products/${id}`),

  // getCategories() → { categories }
  getCategories: () => request("/products/categories"),
};

// ── Cart ──────────────────────────────────────────────────────────────────────

export const cartApi = {
  // get() → { items, itemCount, subtotal, shipping, total }
  get: () => request("/cart"),

  // addItem(productId, quantity?) → updated cart
  addItem: (productId, quantity = 1) =>
    request("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    }),

  // updateItem(productId, quantity) → updated cart (quantity 0 removes item)
  updateItem: (productId, quantity) =>
    request(`/cart/items/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }),

  // removeItem(productId) → updated cart
  removeItem: (productId) =>
    request(`/cart/items/${productId}`, { method: "DELETE" }),

  // clear() → empty cart
  clear: () => request("/cart", { method: "DELETE" }),
};

// ── Orders ────────────────────────────────────────────────────────────────────

export const ordersApi = {
  // placeOrder({ shipping: { name, email, address, city, postcode, country } })
  placeOrder: (shipping) =>
    request("/orders", {
      method: "POST",
      body: JSON.stringify({ shipping }),
    }),

  // getAll() → { count, orders }
  getAll: () => request("/orders"),

  // getById(id) → { order }
  getById: (id) => request(`/orders/${id}`),

  // cancel(id) → { message, order }
  cancel: (id) => request(`/orders/${id}/cancel`, { method: "PATCH" }),
};
