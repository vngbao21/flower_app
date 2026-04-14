import Link from "next/link";

export function HomeHero() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container split-hero" style={{ alignItems: "stretch" }}>
        <div className="surface-card" style={{ padding: "42px clamp(24px, 4vw, 48px)", background: "linear-gradient(140deg, rgba(255,245,238,0.96) 0%, rgba(249,226,214,0.96) 50%, rgba(240,199,184,0.92) 100%)" }}>
          <div className="pill">Hoa tuoi giao dung gio</div>
          <h1 className="section-title">Website ban hoa cho sinh nhat, cuoi hoi va khai truong.</h1>
          <p className="section-copy">
            Giao dien tap trung vao dat hoa nhanh: chon mau, them loi nhan thiep, chon ngay gio giao va thanh toan trong mot quy trinh ro rang.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 28 }}>
            <Link href="/products" className="button">
              Xem bo suu tap
            </Link>
            <Link href="/checkout" className="button-ghost">
              Di den checkout
            </Link>
          </div>
        </div>
        <div style={{ display: "grid", gap: 22 }}>
          <div className="surface-card" style={{ overflow: "hidden", minHeight: 280 }}>
            <img src="https://images.unsplash.com/photo-1487070183336-b863922373d4?auto=format&fit=crop&w=900&q=80" alt="Flower hero" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div className="surface-card" style={{ padding: 24 }}>
            <strong style={{ display: "block", fontSize: 24, marginBottom: 12 }}>Checkout uu tien thong tin nguoi nhan</strong>
            <p style={{ color: "var(--muted)", lineHeight: 1.6, margin: 0 }}>
              Gom dia chi giao, khung gio mong muon, ghi chu don hang va phuong thuc thanh toan nhu COD, chuyen khoan, MoMo, VNPay.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
