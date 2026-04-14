export function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(value);
}

export function calculateTotals(items, catalog) {
  const normalizedItems = items
    .map((item) => {
      const product = catalog.find((entry) => entry.id === item.productId);
      if (!product) {
        return null;
      }

      const quantity = Math.max(1, Number(item.quantity || 1));
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
        subtotal: product.price * quantity
      };
    })
    .filter(Boolean);

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.subtotal, 0);
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;
  const total = subtotal + shippingFee;

  return {
    items: normalizedItems,
    summary: {
      subtotal,
      shippingFee,
      total,
      subtotalText: formatCurrency(subtotal),
      shippingFeeText: shippingFee === 0 ? "Mien phi" : formatCurrency(shippingFee),
      totalText: formatCurrency(total)
    }
  };
}
