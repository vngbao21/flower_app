"use client";

import { useState } from "react";
import { createAdminProduct, deleteAdminProduct, updateAdminProduct } from "@/lib/api";

const emptyForm = {
  name: "",
  description: "",
  shortDescription: "",
  price: "",
  originalPrice: "",
  stock: "",
  image: "",
  badge: "",
  occasions: "",
  categoryId: "",
  isFeatured: false,
  isBestSeller: false
};

export function AdminProductsClient({ initialProducts, categories }) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState({ ...emptyForm, categoryId: categories[0]?.id || "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      shortDescription: product.shortDescription || "",
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      stock: String(product.stock),
      image: product.image,
      badge: product.badge || "",
      occasions: product.occasions.join(", "),
      categoryId: product.category?.id || categories[0]?.id || "",
      isFeatured: Boolean(product.isFeatured),
      isBestSeller: Boolean(product.isBestSeller)
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id || "" });
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    const payload = {
      ...form,
      occasions: form.occasions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    };

    const action = editingId ? updateAdminProduct(editingId, payload) : createAdminProduct(payload);
    const saved = await action.catch((submissionError) => {
      setError(submissionError.message);
      return null;
    });

    if (!saved) {
      return;
    }

    setProducts((current) =>
      editingId ? current.map((item) => (item.id === editingId ? saved : item)) : [saved, ...current]
    );
    resetForm();
  }

  async function onDelete(id) {
    const removed = await deleteAdminProduct(id).then(() => true).catch((submissionError) => {
      setError(submissionError.message);
      return false;
    });

    if (removed) {
      setProducts((current) => current.filter((item) => item.id !== id));
    }
  }

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <form className="surface-card" style={{ padding: 24 }} onSubmit={onSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Sua san pham" : "Them san pham"}</h3>
        <div className="form-grid">
          <label className="field">
            <span>Ten san pham</span>
            <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Danh muc</span>
            <select value={form.categoryId} onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))} required>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Gia ban</span>
            <input type="number" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Gia goc</span>
            <input type="number" value={form.originalPrice} onChange={(event) => setForm((current) => ({ ...current, originalPrice: event.target.value }))} />
          </label>
          <label className="field">
            <span>Ton kho</span>
            <input type="number" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Badge</span>
            <input value={form.badge} onChange={(event) => setForm((current) => ({ ...current, badge: event.target.value }))} />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Link anh</span>
            <input value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} required />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Mo ta ngan</span>
            <textarea value={form.shortDescription} onChange={(event) => setForm((current) => ({ ...current, shortDescription: event.target.value }))} />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Mo ta chi tiet</span>
            <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Dip tang, cach nhau boi dau phay</span>
            <input value={form.occasions} onChange={(event) => setForm((current) => ({ ...current, occasions: event.target.value }))} />
          </label>
        </div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "16px 0" }}>
          <label><input type="checkbox" checked={form.isFeatured} onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))} /> Noi bat</label>
          <label><input type="checkbox" checked={form.isBestSeller} onChange={(event) => setForm((current) => ({ ...current, isBestSeller: event.target.checked }))} /> Ban chay</label>
        </div>
        {error ? <p style={{ color: "#b42318" }}>{error}</p> : null}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="button" type="submit">
            {editingId ? "Luu san pham" : "Them san pham"}
          </button>
          {editingId ? (
            <button className="button-ghost" type="button" onClick={resetForm}>
              Huy
            </button>
          ) : null}
        </div>
      </form>

      <div className="surface-card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Danh sach san pham</h3>
        <div style={{ display: "grid", gap: 16 }}>
          {products.map((product) => (
            <article key={product.id} style={{ padding: 18, borderRadius: 20, background: "rgba(246,231,218,0.5)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
                <div>
                  <strong style={{ fontSize: 20 }}>{product.name}</strong>
                  <div style={{ color: "var(--muted)", marginTop: 8 }}>
                    {product.category?.name} | {product.price.toLocaleString("vi-VN")} VND
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="button" className="button-ghost" onClick={() => startEdit(product)}>
                    Sua
                  </button>
                  <button type="button" className="button-ghost" onClick={() => onDelete(product.id)}>
                    Xoa
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
