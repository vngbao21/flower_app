"use client";

import { useState } from "react";
import { updateOrderStatus } from "@/lib/api";
import { formatCurrency } from "@/lib/currency";

const statuses = [
  "PENDING_PAYMENT",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "DELIVERING",
  "COMPLETED",
  "CANCELLED",
  "FAILED_PAYMENT"
];

const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"];

export function AdminOrdersClient({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);

  async function handleUpdate(orderId, patch) {
    const updated = await updateOrderStatus(orderId, patch).catch(() => null);
    if (!updated) {
      return;
    }

    setOrders((current) => current.map((item) => (item.id === orderId ? updated : item)));
  }

  if (!orders.length) {
    return <p style={{ color: "var(--muted)" }}>Chua co don hang nao duoc tao.</p>;
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {orders.map((order) => (
        <article key={order.id} style={{ padding: 18, borderRadius: 22, background: "rgba(246,231,218,0.5)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
            <div>
              <strong style={{ fontSize: 22 }}>{order.code}</strong>
              <div style={{ color: "var(--muted)", marginTop: 8 }}>
                {order.customerName} | {order.phone}
              </div>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              <select
                value={order.status}
                onChange={(event) => handleUpdate(order.id, { status: event.target.value })}
                style={{ minWidth: 220, borderRadius: 14, padding: "10px 12px", border: "1px solid rgba(44,26,22,0.12)" }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <select
                value={order.paymentStatus}
                onChange={(event) => handleUpdate(order.id, { paymentStatus: event.target.value })}
                style={{ minWidth: 220, borderRadius: 14, padding: "10px 12px", border: "1px solid rgba(44,26,22,0.12)" }}
              >
                {paymentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <span style={{ color: "var(--muted)" }}>
                {order.deliveryDate} - {order.deliveryTime}
              </span>
            </div>
          </div>
          <p style={{ marginBottom: 10, color: "var(--muted)" }}>{order.deliveryAddress}</p>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap", color: "var(--muted)" }}>
            <span>Phuong thuc: {order.paymentMethod}</span>
            <span>Thiep: {order.cardMessage || "Khong co"}</span>
            <span>Ghi chu: {order.orderNote || "Khong co"}</span>
          </div>
          <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span>{order.items.length} san pham</span>
            <strong style={{ fontSize: 22 }}>{formatCurrency(order.summary.total)}</strong>
          </div>
        </article>
      ))}
    </div>
  );
}
