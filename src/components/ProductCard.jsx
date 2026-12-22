import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ProductCard.css";
import Toast from "./Toast";
import BuyNowModal from "./BuyNowModal";

function ProductCard({ image, name, price, rating }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const resumedAction = useRef(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success"
  });

  useEffect(() => {
    const wishlist =
      JSON.parse(
        localStorage.getItem("shoppingWorldWishlist")
      ) || [];

    const exists = wishlist.some(
      (item) => item.name === name
    );

    setIsWishlisted(exists);
  }, [name]);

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

  const isUserLoggedIn = () => {
    const user =
      localStorage.getItem("shoppingWorldUser");

    return !!user;
  };

  const requireLogin = (actionType) => {
    if (!isUserLoggedIn()) {
      setPendingAction({
        type: actionType,
        productName: name
      });
      setShowLoginPopup(true);
      return false;
    }

    return true;
  };

  const openProduct = () => {
    navigate(
      `/product/${encodeURIComponent(name)}`
    );
  };

  const goToLogin = () => {
    setShowLoginPopup(false);

    navigate("/login", {
      state: {
        from: window.location.pathname,
        action: pendingAction,
        message: "Please login to continue shopping."
      }
    });
  };

  const goToSignup = () => {
    setShowLoginPopup(false);

    navigate("/signup", {
      state: {
        from: window.location.pathname,
        action: pendingAction
      }
    });
  };

  const toggleWishlist = (e) => {
    e.stopPropagation();

    if (!requireLogin("wishlist")) {
      return;
    }

    const wishlist =
      JSON.parse(
        localStorage.getItem("shoppingWorldWishlist")
      ) || [];

    const existingProduct = wishlist.find(
      (item) => item.name === name
    );

    let updatedWishlist;

    if (existingProduct) {
      updatedWishlist = wishlist.filter(
        (item) => item.name !== name
      );

      setIsWishlisted(false);

      showToast(
        `${name} removed from wishlist`,
        "wishlist"
      );
    } else {
      updatedWishlist = [
        ...wishlist,
        {
          image,
          name,
          price,
          rating
        }
      ];

      setIsWishlisted(true);

      showToast(
        `${name} added to wishlist`,
        "wishlist"
      );
    }

    localStorage.setItem(
      "shoppingWorldWishlist",
      JSON.stringify(updatedWishlist)
    );

    window.dispatchEvent(
      new Event("wishlistUpdated")
    );
  };

  const addToCart = (e) => {
    e.stopPropagation();

    if (!requireLogin("cart")) {
      return;
    }

    const cart =
      JSON.parse(
        localStorage.getItem("shoppingWorldCart")
      ) || [];

    const existingProduct = cart.find(
      (item) => item.name === name
    );

    if (existingProduct) {
      existingProduct.quantity += 1;
    } else {
      cart.push({
        image,
        name,
        price,
        rating,
        quantity: 1
      });
    }

    localStorage.setItem(
      "shoppingWorldCart",
      JSON.stringify(cart)
    );

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    showToast(
      `${name} added to cart 🛒`,
      "success"
    );
  };

  const openBuyNow = (e) => {
    e.stopPropagation();

    if (!requireLogin("buy")) {
      return;
    }

    setShowBuyModal(true);
  };

  const closeBuyNow = () => {
    setShowBuyModal(false);
  };

  useEffect(() => {
    const action = location.state?.resumeAction;

    if (
      resumedAction.current ||
      !action ||
      action.productName !== name
    ) {
      return;
    }

    const resume = window.setTimeout(() => {
      resumedAction.current = true;

      if (action.type === "wishlist") {
        toggleWishlist({ stopPropagation: () => {} });
      } else if (action.type === "cart") {
        addToCart({ stopPropagation: () => {} });
      } else if (action.type === "buy") {
        openBuyNow({ stopPropagation: () => {} });
      }
    }, 0);

    return () => window.clearTimeout(resume);
  }, [location.state, name]);

  const product = {
    image,
    name,
    price,
    rating
  };

  return (
    <>
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
      />

      {showBuyModal && (
        <BuyNowModal
          product={product}
          onClose={closeBuyNow}
        />
      )}

      {showLoginPopup && (
        <div
          className="login-popup-overlay"
          onClick={() => setShowLoginPopup(false)}
        >
          <div
            className="login-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="login-popup-close"
              onClick={() => setShowLoginPopup(false)}
            >
              ×
            </button>

            <div className="login-popup-icon">
              🔐
            </div>

            <h2>
              Login Required
            </h2>

            <p>
              Please login first to add products
              to your cart, wishlist or buy them.
            </p>

            <button
              className="login-popup-button"
              onClick={goToLogin}
            >
              Login Now
            </button>

            <button
              className="login-popup-signup"
              onClick={goToSignup}
            >
              Create Account
            </button>

            <button
              className="login-popup-cancel"
              onClick={() => setShowLoginPopup(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="product-card">

        <div
          className="image-box"
          onClick={openProduct}
        >
          <span className="discount">
            20% OFF
          </span>

          <button
            className={`heart ${
              isWishlisted ? "active" : ""
            }`}
            onClick={toggleWishlist}
            aria-label={
              isWishlisted
                ? `Remove ${name} from wishlist`
                : `Add ${name} to wishlist`
            }
            aria-pressed={isWishlisted}
          >
            {isWishlisted ? "♥" : "♡"}
          </button>

          <img
            src={image}
            alt={name}
          />
        </div>

        <div className="product-info">

          <h3 onClick={openProduct}>
            {name}
          </h3>

          <p className="rating">
            ⭐ {rating} (245 Reviews)
          </p>

          <h2>{price}</h2>

          <p className="delivery">
            🚚 Free Delivery
          </p>

          <div className="buttons">

            <button
              className="cart-btn"
              onClick={addToCart}
            >
              🛒 Add to Cart
            </button>

            <button
              className="buy-btn"
              onClick={openBuyNow}
            >
              ⚡ Buy Now
            </button>

          </div>

        </div>

      </div>
    </>
  );
}

export default ProductCard;