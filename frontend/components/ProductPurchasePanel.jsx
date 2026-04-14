"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/AddToCartButton";

export function ProductPurchasePanel({ product }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <label className="field" style={{ maxWidth: 180 }}>
        <span>So luong</span>
        <input
          type="number"
          min="1"
          max={product.stock}
          value={quantity}
          onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
        />
      </label>
      <AddToCartButton product={product} quantity={quantity} />
    </div>
  );
}
