const orders = [];

export function listOrders() {
  return [...orders].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function createOrder(order) {
  orders.unshift(order);
  return order;
}

export function getOrderById(id) {
  return orders.find((order) => order.id === id);
}

export function updateOrderStatus(id, status) {
  const order = orders.find((entry) => entry.id === id);
  if (!order) {
    return null;
  }

  order.status = status;
  return order;
}
