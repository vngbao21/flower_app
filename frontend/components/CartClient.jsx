"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getProducts } from "@/lib/api";
import { formatCurrency } from "@/lib/currency";

export function CartClient() {
  const [items, setItems] = useState([]);
  const [catalog, setCatalog] = useState([]);

  useEffect(() => {
    const load = async () => {
      const cart = JSON.parse(window.localStorage.getItem("flower-cart") || "[]");
      setItems(cart);
      const response = await getProducts();
      setCatalog(response.items);
    };

    load();
    window.addEventListener("cart-updated", load);
    return () => window.removeEventListener("cart-updated", load);
  }, []);

  const enriched = items
    .map((item) => {
      const product = catalog.find((entry) => entry.id === item.productId);
      return product ? { ...product, quantity: item.quantity, subtotal: item.quantity * product.price } : null;
    })
    .filter(Boolean);

  const subtotal = enriched.reduce((sum, item) => sum + item.subtotal, 0);

  function updateQuantity(productId, quantity) {
    const next = items.map((item) =>
      item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item
    );

    window.localStorage.setItem("flower-cart", JSON.stringify(next));
    setItems(next);
  }

  function removeItem(productId) {
    const next = items.filter((item) => item.productId !== productId);
    window.localStorage.setItem("flower-cart", JSON.stringify(next));
    setItems(next);
  }

  if (!enriched.length) {
    return (
      <div className="surface-card" style={{ padding: 28 }}>
        <h2>Gio hang dang trong</h2>
        <p style={{ color: "var(--muted)" }}>Hay chon mot mau hoa truoc khi tien hanh thanh toan.</p>
        <Link href="/products" className="button">
          Xem san pham
        </Link>
      </div>
    );
  }

  return (
    <div className="split-layout">
      <div className="surface-card" style={{ padding: 24 }}>
        {enriched.map((item) => (
          <div key={item.id} style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 18, padding: "18px 0", borderBottom: "1px solid rgba(44,26,22,0.08)" }}>
            <img src={item.image} alt={item.name} style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 20 }} />
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 22 }}>{item.name}</strong>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
              <p style={{ color: "var(--muted)" }}>{item.shortDescription}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
                  style={{ width: 90, borderRadius: 12, border: "1px solid rgba(44,26,22,0.12)", padding: "10px 12px" }}
                />
                <button type="button" className="button-ghost" onClick={() => removeItem(item.id)}>
                  Xoa
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="surface-card" style={{ padding: 24, alignSelf: "start" }}>
        <h3 style={{ marginTop: 0 }}>Tom tat don</h3>
        <div style={{ display: "grid", gap: 12, color: "var(--muted)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Tam tinh</span>
            <strong style={{ color: "var(--text)" }}>{formatCurrency(subtotal)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Phi giao du kien</span>
            <strong style={{ color: "var(--text)" }}>{subtotal >= 1000000 ? "Mien phi" : formatCurrency(30000)}</strong>
          </div>
        </div>
        <div style={{ height: 1, background: "rgba(44,26,22,0.08)", margin: "18px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Tong cong</span>
          <strong style={{ fontSize: 24 }}>{formatCurrency(subtotal >= 1000000 ? subtotal : subtotal + 30000)}</strong>
        </div>
        <Link href="/checkout" className="button" style={{ width: "100%", marginTop: 22 }}>
          Tien hanh thanh toan
        </Link>
      </aside>
    </div>
  );
}
