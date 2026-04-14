"use client";

export function AddToCartButton({ product, quantity = 1 }) {
  function handleClick() {
    const current = JSON.parse(window.localStorage.getItem("flower-cart") || "[]");
    const existing = current.find((item) => item.productId === product.id);
    const next = existing
      ? current.map((item) => (item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item))
      : [...current, { productId: product.id, quantity }];

    window.localStorage.setItem("flower-cart", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("cart-updated"));
    window.alert("Da them vao gio hang");
  }

  return (
    <button type="button" className="button" onClick={handleClick}>
      Dat hoa ngay
    </button>
  );
}
