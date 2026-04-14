import { ProductPurchasePanel } from "@/components/ProductPurchasePanel";
import { ProductCard } from "@/components/ProductCard";
import { formatCurrency } from "@/lib/currency";
import { getProduct } from "@/lib/api";

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const response = await getProduct(slug);
  const { product, related } = response;

  return (
    <main className="section">
      <div className="container">
        <div className="split-panel" style={{ gap: 28 }}>
          <div className="surface-card" style={{ overflow: "hidden" }}>
            <img src={product.image} alt={product.name} style={{ width: "100%", aspectRatio: "1 / 1.1", objectFit: "cover" }} />
          </div>
          <div className="surface-card" style={{ padding: 30 }}>
            <div className="pill">{product.badge}</div>
            <h1 style={{ fontSize: 52, marginBottom: 12 }}>{product.name}</h1>
            <p style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 18 }}>{product.description}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0 24px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: 34 }}>{formatCurrency(product.price)}</strong>
              {product.originalPrice ? (
                <span style={{ color: "var(--muted)", textDecoration: "line-through" }}>{formatCurrency(product.originalPrice)}</span>
              ) : null}
            </div>
            <div style={{ display: "grid", gap: 10, color: "var(--muted)", marginBottom: 26 }}>
              <span>Danh gia: {product.rating}/5</span>
              <span>Ton kho: {product.stock} mau san sang giao</span>
              <span>Phu hop: {product.occasions.join(", ")}</span>
            </div>
            <ProductPurchasePanel product={product} />
          </div>
        </div>

        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="pill">Goi y them</div>
          <h2 className="section-title">San pham lien quan</h2>
          <div className="card-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
