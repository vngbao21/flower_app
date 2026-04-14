import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";

export default function AdminHomePage() {
  return (
    <main className="section">
      <div className="container">
        <div className="pill">Admin</div>
        <h1 className="section-title">Quan tri shop hoa</h1>
        <AdminNav />
        <div className="card-grid">
          {[
            {
              href: "/admin/orders",
              title: "Don hang",
              copy: "Theo doi trang thai thanh toan, giao hang va ghi chu khach."
            },
            {
              href: "/admin/products",
              title: "San pham",
              copy: "Them, sua, xoa san pham, ton kho, gia va cac dip tang."
            },
            {
              href: "/admin/categories",
              title: "Danh muc",
              copy: "Quan ly bo hoa tuoi, hoa cuoi, khai truong va cac nhom khac."
            }
          ].map((item) => (
            <article key={item.href} className="surface-card" style={{ padding: 24 }}>
              <strong style={{ display: "block", fontSize: 28, marginBottom: 12 }}>{item.title}</strong>
              <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{item.copy}</p>
              <Link href={item.href} className="button">
                Mo khu nay
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
