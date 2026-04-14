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
    subtotal,
    shippingFee,
    total
  };
}

export function serializeOrder(order) {
  return {
    id: order.id,
    code: order.code,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    customerName: order.customerName,
    phone: order.phone,
    email: order.email,
    recipientName: order.recipientName,
    deliveryAddress: order.deliveryAddress,
    deliveryDate: order.deliveryDate instanceof Date ? order.deliveryDate.toISOString().slice(0, 10) : order.deliveryDate,
    deliveryTime: order.deliveryTime,
    orderNote: order.orderNote || "",
    cardMessage: order.cardMessage || "",
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.subtotal
    })),
    summary: {
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      total: order.total,
      subtotalText: formatCurrency(order.subtotal),
      shippingFeeText: order.shippingFee ? formatCurrency(order.shippingFee) : "Mien phi",
      totalText: formatCurrency(order.total)
    },
    paymentUrl: order.paymentUrl || null,
    paymentTransactionId: order.paymentTransactionId || null
  };
}
