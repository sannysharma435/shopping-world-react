import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Cart.css";
import Toast from "../components/Toast";
import BuyNowModal from "../components/BuyNowModal";
import {
  getCartItemCount,
  normalizeCart,
  readCart,
  saveCart
} from "../services/cartService";

const API_URL = import.meta.env.VITE_API_URL || "https://shopping-world-react.onrender.com";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success"
  });

  const currentUser = JSON.parse(localStorage.getItem("shoppingWorldUser") || "null");

  // Load cart from server if logged in, else localStorage
  useEffect(() => {
    const fetchServerCart = async () => {
      if (currentUser && currentUser.id) {
        try {
          const res = await fetch(`${API_URL}/api/cart/${currentUser.id}`);
          const data = await res.json();
          if (res.ok && Array.isArray(data.cart)) {
            const serverCart = normalizeCart(data.cart);
            setCart(serverCart);
            saveCart(serverCart);
            return;
          }
        } catch (err) {
          console.error("Failed to fetch server cart, falling back to local:", err);
        }
      }
      const savedCart = readCart();
      setCart(savedCart);
    };

    fetchServerCart();
  }, [currentUser]);

  const showToast = (message, type = "success") => {
    setToast({
      show: true,
      message,
      type
    });

    setTimeout(() => {
      setToast({
        show: false,
        message: "",
        type: "success"
      });
    }, 2800);
  };

  const syncCartWithServer = async (updatedCart) => {
    window.dispatchEvent(new Event("cartUpdated"));

    if (currentUser && currentUser.id) {
      try {
        await fetch(`${API_URL}/api/cart`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: currentUser.id,
            cart: updatedCart
          })
        });
      } catch (err) {
        console.error("Failed to sync cart with server:", err);
      }
    }
  };

  const updateCart = (updatedCart) => {
    const normalizedCart = saveCart(updatedCart);
    setCart(normalizedCart);
    syncCartWithServer(normalizedCart);
  };

  const increaseQuantity = (index) => {
    const updatedCart = [...cart];
    updatedCart[index].quantity = Number(updatedCart[index].quantity) + 1;
    updateCart(updatedCart);
    showToast(`${updatedCart[index].name} quantity increased`, "success");
  };

  const decreaseQuantity = (index) => {
    const updatedCart = [...cart];

    if (updatedCart[index].quantity > 1) {
      updatedCart[index].quantity -= 1;
      showToast(`${updatedCart[index].name} quantity decreased`, "success");
    } else {
      const productName = updatedCart[index].name;
      updatedCart.splice(index, 1);
      showToast(`${productName} removed from cart`, "wishlist");
    }

    updateCart(updatedCart);
  };

  const removeProduct = (index) => {
    const productName = cart[index].name;
    const updatedCart = [...cart];
    updatedCart.splice(index, 1);
    updateCart(updatedCart);
    showToast(`${productName} removed from cart`, "wishlist");
  };

  const clearCart = () => {
    updateCart([]);
    showToast("All products removed from cart", "wishlist");
  };

  const moveToWishlist = (index) => {
    const product = cart[index];
    const wishlist = JSON.parse(localStorage.getItem("shoppingWorldWishlist")) || [];

    if (!wishlist.some((item) => item.name === product.name)) {
      wishlist.push({
        image: product.image,
        name: product.name,
        price: product.price,
        rating: product.rating
      });

      localStorage.setItem("shoppingWorldWishlist", JSON.stringify(wishlist));
      window.dispatchEvent(new Event("wishlistUpdated"));
    }

    removeProduct(index);
    showToast(`${product.name} moved to wishlist`, "wishlist");
  };

  const applyCoupon = () => {
    const normalizedCoupon = couponCode.trim().toUpperCase();

    if (normalizedCoupon === "SHOP10") {
      setAppliedCoupon(normalizedCoupon);
      setCouponMessage("Coupon applied: 10% off");
    } else {
      setAppliedCoupon("");
      setCouponMessage("Try the available SHOP10 offer.");
    }
  };

  const getPrice = (price) => {
    return Number(String(price).replace(/[^0-9.]/g, "")) || 0;
  };

  const subtotal = cart.reduce(
    (total, item) => total + getPrice(item.price) * Number(item.quantity),
    0
  );

  const delivery = 0;
  const discount = appliedCoupon ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + delivery - discount;

  const cartBundleProduct = {
    name: `Cart Order (${getCartItemCount(cart)} items)`,
    image: cart[0]?.image || "",
    price: total,
    rating: 5.0
  };

  return (
    <>
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
      />

      {showCheckoutModal && (
        <BuyNowModal
          product={cartBundleProduct}
          onClose={() => setShowCheckoutModal(false)}
          onOrderSuccess={() => updateCart([])}
        />
      )}

      <div className="cart-page">

        <div className="cart-header">
          <h1>
            Your <span>Cart</span>
          </h1>

          {cart.length > 0 && (
            <button
              className="clear-cart"
              onClick={clearCart}
            >
              🗑️ Clear Cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <button onClick={() => navigate("/shop")}>
              🛍️ Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">

            <div className="cart-items">
              {cart.map((item, index) => (
                <div
                  className="cart-item"
                  key={`${item.name}-${index}`}
                >
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <h2>{item.name}</h2>
                    <p>⭐ {item.rating || 4.5}</p>
                    <h3>
                      ₹{getPrice(item.price).toLocaleString("en-IN")}
                    </h3>

                    <div className="quantity">
                      <button onClick={() => decreaseQuantity(index)}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => increaseQuantity(index)}>
                        +
                      </button>
                    </div>

                    <button
                      className="move-wishlist-btn"
                      onClick={() => moveToWishlist(index)}
                    >
                      ♡ Move to Wishlist
                    </button>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeProduct(index)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </div>

              <div className="cart-coupon">
                <label htmlFor="cart-coupon-code">Have a coupon?</label>
                <div>
                  <input
                    id="cart-coupon-code"
                    value={couponCode}
                    placeholder="Enter code"
                    onChange={(event) => {
                      setCouponCode(event.target.value);
                      setCouponMessage("");
                    }}
                  />
                  <button type="button" onClick={applyCoupon}>
                    Apply
                  </button>
                </div>
                <small>
                  {couponMessage || "Available offer: SHOP10"}
                </small>
              </div>

              {discount > 0 && (
                <div className="summary-row discount-row">
                  <span>Coupon discount</span>
                  <strong>-₹{discount.toLocaleString("en-IN")}</strong>
                </div>
              )}

              <div className="summary-row">
                <span>Delivery</span>
                <strong className="free">FREE</strong>
              </div>

              <div className="summary-line"></div>

              <div className="summary-total">
                <span>Total</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={() => setShowCheckoutModal(true)}
              >
                💳 Proceed to Checkout
              </button>

              <button
                className="continue-btn"
                onClick={() => navigate("/shop")}
              >
                ← Continue Shopping
              </button>
            </div>

          </div>
        )}

      </div>
    </>
  );
}

export default Cart;