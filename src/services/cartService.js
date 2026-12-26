const CART_STORAGE_KEY = "shoppingWorldCart";

export function normalizeCart(cart) {
  if (!Array.isArray(cart)) return [];

  return cart
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((item) => {
      const quantity = Number(item.quantity);

      return {
        ...item,
        quantity:
          Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 1
      };
    });
}

export function readCart() {
  const storedCart = localStorage.getItem(CART_STORAGE_KEY);
  const parsedCart = storedCart ? JSON.parse(storedCart) : [];
  const normalizedCart = normalizeCart(parsedCart);

  if (JSON.stringify(parsedCart) !== JSON.stringify(normalizedCart)) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizedCart));
  }

  return normalizedCart;
}

export function saveCart(cart) {
  const normalizedCart = normalizeCart(cart);
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizedCart));
  return normalizedCart;
}

export function getCartItemCount(cart) {
  return normalizeCart(cart).reduce(
    (total, item) => total + item.quantity,
    0
  );
}
