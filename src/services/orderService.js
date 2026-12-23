function getOrdersKey(user) {
  const identifier = user?.id ?? user?.email?.trim().toLowerCase();
  if (!identifier) {
    throw new Error("A signed-in user is required to access order history.");
  }

  return `shoppingWorldOrders:${identifier}`;
}

export function getUserOrders(user) {
  const orders = JSON.parse(localStorage.getItem(getOrdersKey(user)) || "[]");
  return Array.isArray(orders) ? orders : [];
}

export function saveUserOrder(user, order) {
  const orders = getUserOrders(user);
  localStorage.setItem(
    getOrdersKey(user),
    JSON.stringify([order, ...orders])
  );
}
