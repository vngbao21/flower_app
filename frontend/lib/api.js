const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function handleResponse(response) {
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || "Request failed");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  return handleResponse(response);
}

export async function apiSend(path, method, payload) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return handleResponse(response);
}

export function getProducts(query = "") {
  return apiGet(`/products${query}`);
}

export function getFeaturedProducts() {
  return apiGet("/products/featured");
}

export function getProduct(slug) {
  return apiGet(`/products/${slug}`);
}

export function getCategories() {
  return apiGet("/categories");
}

export function createCategory(payload) {
  return apiSend("/categories", "POST", payload);
}

export function updateCategory(id, payload) {
  return apiSend(`/categories/${id}`, "PATCH", payload);
}

export function deleteCategory(id) {
  return apiSend(`/categories/${id}`, "DELETE", {});
}

export function getAdminProducts() {
  return apiGet("/admin/products");
}

export function createAdminProduct(payload) {
  return apiSend("/admin/products", "POST", payload);
}

export function updateAdminProduct(id, payload) {
  return apiSend(`/admin/products/${id}`, "PATCH", payload);
}

export function deleteAdminProduct(id) {
  return apiSend(`/admin/products/${id}`, "DELETE", {});
}

export function createOrder(payload) {
  return apiSend("/orders", "POST", payload);
}

export function getOrders() {
  return apiGet("/orders");
}

export function getOrder(id) {
  return apiGet(`/orders/${id}`);
}

export function updateOrderStatus(id, payload) {
  return apiSend(`/orders/${id}/status`, "PATCH", payload);
}
