import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

// Use environment variable for API URL
// Fallback to production URL if not set
const API_URL = import.meta.env.VITE_API_URL || "https://priyankas-collection.onrender.com";

export const api = axios.create({
  baseURL: API_URL,
});

export const googleAuth = (code) => api.post(`/auth/google`, { code });

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

export const wishlist = {
  getMy: () => api.get("/wishlist/my"),
  add: (item) => api.post("/wishlist/add", { item }),
  remove: (productId, name) => api.post("/wishlist/remove", { productId, name }),
};

export const orders = {
  create: (payload) => api.post("/orders", payload),
  getMy: () => api.get("/orders/my"),
  cancel: (orderId) => api.post("/orders/cancel", { orderId }),
};

export const addresses = {
  getMy: () => api.get("/addresses/my"),
  add: (payload) => api.post("/addresses/add", payload),
  update: (id, payload) => api.patch(`/addresses/${id}`, payload),
  remove: (id) => api.delete(`/addresses/${id}`),
  setDefault: (id) => api.post("/addresses/set-default", { id }),
};

export const cart = {
  getMy: () => api.get("/cart/my"),
  add: ({ item }) => api.post("/cart/add", { item }),
  remove: (cartItemId) => api.post("/cart/remove", { cartItemId }),
  updateQty: (cartItemId, delta) => api.post("/cart/update-qty", { cartItemId, delta }),
  clear: () => api.post("/cart/clear"),
};

export const products = {
  add: (productData) => api.post("/products/add", productData),
  getAll: () => api.get("/products/list"),
  getById: (id) => api.get(`/products/${id}`),
  delete: (id) => api.delete(`/products/remove/${id}`),
};

export const contact = {
  getAll: (status) => api.get(`/contact/all${status ? `?status=${status}` : ''}`),
  updateStatus: (id, status) => api.patch(`/contact/${id}/status`, { status }),
  delete: (id) => api.delete(`/contact/${id}`),
};
