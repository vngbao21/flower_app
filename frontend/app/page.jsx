import Link from "next/link";
import { HomeHero } from "@/components/HomeHero";
import { ProductCard } from "@/components/ProductCard";
import { getFeaturedProducts, getProducts } from "@/lib/api";

export default async function HomePage() {
  const [featured, productResponse] = await Promise.all([getFeaturedProducts(), getProducts()]);
  const occasions = productResponse.meta.occasions;
  const featuredCategories = productResponse.meta.featuredCategories;

  return (
    <main>
      <HomeHero />

      <section className="section">
        <div className="container">
          <div className="pill">Danh muc noi bat</div>
          <h2 className="section-title">Thiet ke theo tung dip tang hoa</h2>
          <div className="card-grid">
            {featuredCategories.map((category) => (
              <article key={category.slug} className="surface-card" style={{ padding: 26 }}>
                <strong style={{ fontSize: 30 }}>{category.title}</strong>
                <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{category.description}</p>
                <Link href={`/products?category=${category.slug || occasions[0]?.slug || ""}`} className="button-ghost">
                  Xem san pham
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="pill">Ban chay</div>
          <h2 className="section-title">Mau hoa duoc dat nhieu nhat</h2>
          <div className="card-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container surface-card" style={{ padding: 28, display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 24, alignItems: "center" }}>
          <div>
            <div className="pill">Checkout flow</div>
            <h2 style={{ fontSize: 42, marginBottom: 12 }}>Khach hang chon dia chi, lich giao va thanh toan trong mot man hinh.</h2>
          </div>
          <div style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 18 }}>
            Quy trinh dat hoa uu tien thong tin giao hang, ghi chu thiep va phuong thuc thanh toan. Dieu nay phu hop website shop hoa hon checkout thuong mai dien tu thong thuong.
          </div>
        </div>
      </section>
    </main>
  );
}
