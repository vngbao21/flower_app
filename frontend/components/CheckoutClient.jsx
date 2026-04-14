"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createOrder, getProducts } from "@/lib/api";
import { formatCurrency } from "@/lib/currency";

const initialForm = {
  customerName: "",
  phone: "",
  email: "",
  recipientName: "",
  deliveryAddress: "",
  deliveryDate: "",
  deliveryTime: "09:00 - 11:00",
  paymentMethod: "COD",
  orderNote: "",
  cardMessage: ""
};

export function CheckoutClient() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [cart, setCart] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setCart(JSON.parse(window.localStorage.getItem("flower-cart") || "[]"));
      const response = await getProducts();
      setCatalog(response.items);
    };

    load();
  }, []);

  const summary = useMemo(() => {
    const items = cart
      .map((entry) => {
        const product = catalog.find((item) => item.id === entry.productId);
        return product ? { ...product, quantity: entry.quantity, subtotal: product.price * entry.quantity } : null;
      })
      .filter(Boolean);
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const shippingFee = subtotal >= 1000000 ? 0 : 30000;
    return { items, subtotal, shippingFee, total: subtotal + shippingFee };
  }, [cart, catalog]);

  function onChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const order = await createOrder({
        ...form,
        items: cart
      });
      if (order.redirectTo) {
        window.localStorage.setItem("pending-order-code", order.code);
        window.location.href = order.redirectTo;
        return;
      }

      window.localStorage.removeItem("flower-cart");
      router.push(`/order-success?orderId=${order.code}`);
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!summary.items.length) {
    return <p style={{ color: "var(--muted)" }}>Chua co san pham trong gio hang de thanh toan.</p>;
  }

  return (
    <div className="split-layout">
      <form className="surface-card" style={{ padding: 26 }} onSubmit={handleSubmit}>
        <div className="pill">Checkout</div>
        <h2 style={{ marginTop: 18, fontSize: 38 }}>Thong tin giao hoa</h2>
        <div className="form-grid">
          <label className="field">
            <span>Ten nguoi dat</span>
            <input name="customerName" value={form.customerName} onChange={onChange} required />
          </label>
          <label className="field">
            <span>So dien thoai</span>
            <input name="phone" value={form.phone} onChange={onChange} required />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={onChange} />
          </label>
          <label className="field">
            <span>Nguoi nhan</span>
            <input name="recipientName" value={form.recipientName} onChange={onChange} required />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Dia chi giao hang</span>
            <input name="deliveryAddress" value={form.deliveryAddress} onChange={onChange} required />
          </label>
          <label className="field">
            <span>Ngay giao</span>
            <input name="deliveryDate" type="date" value={form.deliveryDate} onChange={onChange} required />
          </label>
          <label className="field">
            <span>Khung gio giao</span>
            <select name="deliveryTime" value={form.deliveryTime} onChange={onChange}>
              <option>08:00 - 10:00</option>
              <option>09:00 - 11:00</option>
              <option>11:00 - 13:00</option>
              <option>14:00 - 16:00</option>
              <option>16:00 - 18:00</option>
              <option>18:00 - 20:00</option>
            </select>
          </label>
          <label className="field">
            <span>Phuong thuc thanh toan</span>
            <select name="paymentMethod" value={form.paymentMethod} onChange={onChange}>
              <option value="COD">COD</option>
              <option value="BANK_TRANSFER">Chuyen khoan</option>
              <option value="MOMO">MoMo</option>
              <option value="VNPAY">VNPay</option>
            </select>
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Loi nhan thiep</span>
            <textarea name="cardMessage" value={form.cardMessage} onChange={onChange} placeholder="Chuc mung sinh nhat..." />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Ghi chu don hang</span>
            <textarea name="orderNote" value={form.orderNote} onChange={onChange} placeholder="Giao truoc 10h, goi dien truoc khi giao..." />
          </label>
        </div>
        {error ? <p style={{ color: "#b42318" }}>{error}</p> : null}
        <button type="submit" className="button" disabled={submitting} style={{ marginTop: 20 }}>
          {submitting ? "Dang xu ly..." : "Dat don ngay"}
        </button>
      </form>

      <aside className="surface-card" style={{ padding: 26, alignSelf: "start" }}>
        <h3 style={{ marginTop: 0, fontSize: 30 }}>Don hang cua ban</h3>
        <div style={{ display: "grid", gap: 16 }}>
          {summary.items.map((item) => (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: "82px 1fr", gap: 14 }}>
              <img src={item.image} alt={item.name} style={{ width: 82, height: 82, objectFit: "cover", borderRadius: 18 }} />
              <div>
                <strong>{item.name}</strong>
                <div style={{ color: "var(--muted)", marginTop: 6 }}>
                  {item.quantity} x {formatCurrency(item.price)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 1, background: "rgba(44,26,22,0.08)", margin: "20px 0" }} />
        <div style={{ display: "grid", gap: 10, color: "var(--muted)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Tam tinh</span>
            <strong style={{ color: "var(--text)" }}>{formatCurrency(summary.subtotal)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Phi giao</span>
            <strong style={{ color: "var(--text)" }}>{summary.shippingFee ? formatCurrency(summary.shippingFee) : "Mien phi"}</strong>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
          <span>Tong</span>
          <strong style={{ fontSize: 26 }}>{formatCurrency(summary.total)}</strong>
        </div>
      </aside>
    </div>
  );
}
