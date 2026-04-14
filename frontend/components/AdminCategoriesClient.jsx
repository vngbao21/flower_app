"use client";

import { useState } from "react";
import { createCategory, deleteCategory, updateCategory } from "@/lib/api";

const emptyForm = { name: "", description: "", image: "" };

export function AdminCategoriesClient({ initialCategories }) {
  const [categories, setCategories] = useState(initialCategories);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function startEdit(category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      description: category.description || "",
      image: category.image || ""
    });
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    const action = editingId ? updateCategory(editingId, form) : createCategory(form);
    const saved = await action.catch((submissionError) => {
      setError(submissionError.message);
      return null;
    });

    if (!saved) {
      return;
    }

    setCategories((current) =>
      editingId ? current.map((item) => (item.id === editingId ? saved : item)) : [...current, saved]
    );
    setEditingId(null);
    setForm(emptyForm);
  }

  async function onDelete(id) {
    const removed = await deleteCategory(id).then(() => true).catch((submissionError) => {
      setError(submissionError.message);
      return false;
    });

    if (removed) {
      setCategories((current) => current.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="split-layout">
      <form className="surface-card" style={{ padding: 24 }} onSubmit={onSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Sua danh muc" : "Them danh muc"}</h3>
        <div className="form-grid">
          <label className="field">
            <span>Ten danh muc</span>
            <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Link anh</span>
            <input value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Mo ta</span>
            <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </label>
        </div>
        {error ? <p style={{ color: "#b42318" }}>{error}</p> : null}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="button" type="submit">
            {editingId ? "Luu thay doi" : "Them danh muc"}
          </button>
          {editingId ? (
            <button className="button-ghost" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Huy
            </button>
          ) : null}
        </div>
      </form>

      <div className="surface-card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Danh sach danh muc</h3>
        <div style={{ display: "grid", gap: 16 }}>
          {categories.map((category) => (
            <article key={category.id} style={{ padding: 18, borderRadius: 20, background: "rgba(246,231,218,0.5)" }}>
              <strong style={{ fontSize: 20 }}>{category.name}</strong>
              <p style={{ color: "var(--muted)" }}>{category.description}</p>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <span style={{ color: "var(--muted)" }}>{category.productCount} san pham</span>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="button" className="button-ghost" onClick={() => startEdit(category)}>
                    Sua
                  </button>
                  <button type="button" className="button-ghost" onClick={() => onDelete(category.id)}>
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
