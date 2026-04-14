import { AdminOrdersClient } from "@/components/AdminOrdersClient";
import { AdminNav } from "@/components/AdminNav";
import { getOrders } from "@/lib/api";

export default async function AdminOrdersPage() {
  const orders = await getOrders().catch(() => []);

  return (
    <main className="section">
      <div className="container">
        <div className="pill">Admin</div>
        <h1 className="section-title">Quan ly don hang</h1>
        <AdminNav />
        <div className="surface-card" style={{ padding: 24 }}>
          <AdminOrdersClient initialOrders={orders} />
        </div>
      </div>
    </main>
  );
}
