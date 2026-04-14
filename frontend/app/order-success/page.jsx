import Link from "next/link";
import { getOrder } from "@/lib/api";

export default async function OrderSuccessPage({ searchParams }) {
  const params = await searchParams;
  const orderId = params.orderId;
  const payment = params.payment;
  const order = orderId ? await getOrder(orderId).catch(() => null) : null;

  return (
    <main className="section">
      <div className="container">
        <div className="surface-card" style={{ padding: 30, maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
          <div className="pill">Thanh cong</div>
          <h1 className="section-title" style={{ marginBottom: 20 }}>
            {payment === "failed" ? "Thanh toan chua thanh cong" : "Don hoa da duoc ghi nhan"}
          </h1>
          <p className="section-copy" style={{ margin: "0 auto" }}>
            Ma don hang cua ban la <strong>{order?.code || orderId || "dang cap nhat"}</strong>. Trang thai hien tai:{" "}
            <strong>{order?.status || "dang cap nhat"}</strong>.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginTop: 28 }}>
            <Link href="/products" className="button">
              Tiep tuc mua hoa
            </Link>
            <Link href="/admin/orders" className="button-ghost">
              Xem don o admin
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
