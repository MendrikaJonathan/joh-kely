// api.js
// Fichier prêt pour Vercel et développement local

// BASE API : utilise la variable d'environnement pour le déploiement
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error || "Erreur serveur");

  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    req("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data) =>
    req("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  // Users
  getUsers: () => req("/users"),
  toggleBan: (id) => req("/users/" + id + "/ban", { method: "PATCH" }),

  // Products
  getProducts: (p = {}) => {
    const qs = new URLSearchParams(p).toString();
    return req("/products" + (qs ? "?" + qs : ""));
  },
  getProduct: (id) => req("/products/" + id),
  createProduct: (d) => req("/products", { method: "POST", body: JSON.stringify(d) }),
  updateProduct: (id, d) => req("/products/" + id, { method: "PUT", body: JSON.stringify(d) }),
  deleteProduct: (id) => req("/products/" + id, { method: "DELETE" }),

  // Orders
  getOrders: (clientId) => req("/orders" + (clientId ? "?clientId=" + clientId : "")),
  createOrder: (d) => req("/orders", { method: "POST", body: JSON.stringify(d) }),
  updateOrderStatus: (id, status) =>
    req("/orders/" + id + "/status", { method: "PATCH", body: JSON.stringify({ status }) }),

  // Payments
  getPayments: (userId) => req("/payments" + (userId ? "?userId=" + userId : "")),
  createPayment: (d) => req("/payments", { method: "POST", body: JSON.stringify(d) }),
  updatePaymentStatus: (id, status) =>
    req("/payments/" + id + "/status", { method: "PATCH", body: JSON.stringify({ status }) }),

  // Stats & Categories
  getStats: () => req("/stats"),
  getCategories: () => req("/categories"),

  // Upload image
  uploadImage: async (file) => {
    const fd = new FormData();
    fd.append("image", file);

    const res = await fetch(BASE + "/upload", { method: "POST", body: fd });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Erreur upload");
    return data.url;
  },
};