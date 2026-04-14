"use client";

import Link from "next/link";
import { formatCurrency } from "@/lib/currency";

export function ProductCard({ product }) {
  return (
    <article className="surface-card" style={{ overflow: "hidden" }}>
      <Link href={`/products/${product.slug}`}>
        <div style={{ position: "relative", aspectRatio: "4 / 4.8", overflow: "hidden" }}>
          <img src={product.image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <span style={{ position: "absolute", top: 16, left: 16, padding: "8px 12px", borderRadius: 999, background: "rgba(255,255,255,0.88)", fontSize: 13 }}>
            {product.badge}
          </span>
        </div>
      </Link>
      <div style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
          <div>
            <Link href={`/products/${product.slug}`} style={{ fontSize: 22, fontWeight: 600 }}>
              {product.name}
            </Link>
            <p style={{ margin: "8px 0 0", color: "var(--muted)", lineHeight: 1.6 }}>{product.shortDescription}</p>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, gap: 12, flexWrap: "wrap" }}>
          <div>
            <strong style={{ fontSize: 22 }}>{formatCurrency(product.price)}</strong>
            {product.originalPrice > 0 ? (
              <span style={{ marginLeft: 10, color: "var(--muted)", textDecoration: "line-through" }}>
                {formatCurrency(product.originalPrice)}
              </span>
            ) : null}
          </div>
          <span style={{ color: "var(--muted)" }}>Da ban {product.sold}</span>
        </div>
      </div>
    </article>
  );
}
