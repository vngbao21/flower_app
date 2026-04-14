import { CartClient } from "@/components/CartClient";

export default function CartPage() {
  return (
    <main className="section">
      <div className="container">
        <div className="pill">Gio hang</div>
        <h1 className="section-title">Xem lai hoa da chon truoc khi thanh toan</h1>
        <CartClient />
      </div>
    </main>
  );
}
