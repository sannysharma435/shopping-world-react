import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { useEffect, useRef, useState } from "react";
import { categories } from "../data/categories";
import { getProducts } from "../services/productService";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getWords(text) {
  return normalizeText(text)
    .split(" ")
    .filter((word) => word.length > 0);
}

function singularize(word) {
  if (word.length <= 3) return word;
  if (word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.endsWith("ves")) return word.slice(0, -3) + "f";
  if (word.endsWith("es")) return word.slice(0, -2);
  if (word.endsWith("s")) return word.slice(0, -1);
  return word;
}

function levenshteinDistance(first, second) {
  const a = String(first);
  const b = String(second);

  const matrix = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

function getWordScore(searchWord, productWords) {
  const normalizedSearch = singularize(searchWord);
  let bestScore = 0;

  productWords.forEach((productWord) => {
    const normalizedProduct = singularize(productWord);

    if (normalizedProduct === normalizedSearch) {
      bestScore = Math.max(bestScore, 100);
      return;
    }

    if (
      normalizedProduct.includes(normalizedSearch) ||
      normalizedSearch.includes(normalizedProduct)
    ) {
      bestScore = Math.max(bestScore, 80);
      return;
    }

    if (normalizedSearch.length >= 4 && normalizedProduct.length >= 4) {
      const distance = levenshteinDistance(normalizedSearch, normalizedProduct);
      const allowedDistance = normalizedSearch.length >= 7 ? 2 : 1;

      if (distance <= allowedDistance) {
        bestScore = Math.max(bestScore, 60);
      }
    }
  });

  return bestScore;
}

function getProductScore(product, search) {
  const searchWords = getWords(search);
  if (!searchWords.length) return 0;

  const nameWords = getWords(product.name);
  const categoryWords = getWords(product.category);
  const brandWords = getWords(product.brand);
  const descriptionWords = getWords(product.description);

  let score = 0;
  let matchedWords = 0;

  searchWords.forEach((searchWord) => {
    const nameScore = getWordScore(searchWord, nameWords);
    const categoryScore = getWordScore(searchWord, categoryWords);
    const brandScore = getWordScore(searchWord, brandWords);
    const descriptionScore = getWordScore(searchWord, descriptionWords);

    const bestScore = Math.max(
      nameScore,
      categoryScore,
      brandScore,
      descriptionScore
    );

    if (bestScore > 0) {
      matchedWords += 1;
      if (nameScore > 0) score += nameScore + 40;
      else if (brandScore > 0) score += brandScore + 25;
      else if (categoryScore > 0) score += categoryScore + 20;
      else score += descriptionScore;
    }
  });

  const fullText = normalizeText(
    `${product.name} ${product.category} ${product.brand} ${product.description}`
  );
  const fullSearch = normalizeText(search);

  if (fullSearch.length > 1 && fullText.includes(fullSearch)) {
    score += 100;
  }

  if (matchedWords === searchWords.length) {
    score += 100;
  }

  return score;
}

function Navbar({ search = "", setSearch, user, theme, setTheme }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");
  const isAdmin = localStorage.getItem("shoppingWorldAdmin") === "true";

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [products, setProducts] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() =>
    JSON.parse(localStorage.getItem("shoppingWorldRecentSearches")) || []
  );
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const navbarRef = useRef(null);
  const categoriesRef = useRef(null);
  const searchBoxRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const categoriesToggleRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
    setShowSearchPanel(false);
  }, [location.pathname]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        categoriesRef.current &&
        !categoriesRef.current.contains(event.target)
      ) {
        setCategoriesOpen(false);
      }

      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target)
      ) {
        setShowSearchPanel(false);
      }

      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSearchPanel(false);
        if (categoriesOpen) {
          setCategoriesOpen(false);
          categoriesToggleRef.current?.focus();
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [categoriesOpen, mobileMenuOpen]);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("shoppingWorldCart")) || [];
    const count = cart.reduce((total, item) => total + (item.quantity || 0), 0);
    setCartCount(count);
  };

  const updateWishlistCount = () => {
    const wishlist =
      JSON.parse(localStorage.getItem("shoppingWorldWishlist")) || [];
    setWishlistCount(wishlist.length);
  };

  useEffect(() => {
    updateCartCount();
    updateWishlistCount();

    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("shoppingWorldCartUpdated", updateCartCount);
    window.addEventListener("wishlistUpdated", updateWishlistCount);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("shoppingWorldCartUpdated", updateCartCount);
      window.removeEventListener("wishlistUpdated", updateWishlistCount);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        if (active) setProducts(data);
      } catch (error) {
        console.error("NAVBAR PRODUCT ERROR:", error);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const searchText = search.trim();

  const suggestions = searchText
    ? products
        .map((product) => ({
          product,
          score: getProductScore(product, searchText)
        }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 7)
        .map((item) => item.product)
    : [];

  const openProduct = (productName) => {
    setSearch("");
    setShowSearchPanel(false);
    navigate(`/product/${encodeURIComponent(productName)}`);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setShowSearchPanel(true);
  };

  const saveSearch = (value) => {
    const normalizedValue = value.trim();
    if (!normalizedValue) return;

    const updatedSearches = [
      normalizedValue,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== normalizedValue.toLowerCase()
      )
    ].slice(0, 5);

    setRecentSearches(updatedSearches);
    localStorage.setItem(
      "shoppingWorldRecentSearches",
      JSON.stringify(updatedSearches)
    );
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearchSubmit();
    }
  };

  const handleSearchSubmit = () => {
    saveSearch(search);
    setShowSearchPanel(false);
    const params = new URLSearchParams();
    if (searchText) params.set("search", searchText);
    const query = params.toString();
    navigate(`/shop${query ? `?${query}` : ""}`);
  };

  const openCategory = (category) => {
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    navigate(`/shop?category=${encodeURIComponent(category)}`);
  };

  if (isAdminPage && isAdmin) {
    return null;
  }

  return (
    <nav
      className={`navbar${mobileMenuOpen ? " mobile-open" : ""}`}
      ref={navbarRef}
      aria-label="Main navigation"
    >
      <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
        Shopping <span>World</span>
      </Link>

      <button
        className="mobile-menu-toggle"
        type="button"
        ref={mobileToggleRef}
        aria-label={
          mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={mobileMenuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMobileMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <ul className="menu" id="primary-navigation">
        <li>
          <Link
            to="/"
            className={location.pathname === "/" ? "active-nav-link" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>
        </li>

        <li>
          <Link
            to="/shop"
            className={location.pathname === "/shop" ? "active-nav-link" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            Shop
          </Link>
        </li>

        <li>
          <Link
            to="/my-orders"
            className={location.pathname === "/my-orders" ? "active-nav-link" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 8h14l1 12H4L5 8Z" />
              <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              <path d="M9 13h6" />
            </svg>
            My Orders
          </Link>
        </li>

        <li
          className={`categories-menu${categoriesOpen ? " is-open" : ""}`}
          ref={categoriesRef}
        >
          <button
            className="category-dropdown-toggle"
            type="button"
            ref={categoriesToggleRef}
            aria-label="Browse all categories"
            aria-expanded={categoriesOpen}
            aria-controls="categories-dropdown"
            onClick={() => setCategoriesOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Categories</span>
            <span className="category-chevron" aria-hidden="true">
              ▾
            </span>
          </button>

          <div
            className="categories-dropdown"
            id="categories-dropdown"
            aria-hidden={!categoriesOpen}
          >
            <div className="dropdown-header">
              <div>
                <span>EXPLORE COLLECTION</span>
                <h3>Shop by Category</h3>
              </div>

              <Link
                to="/categories"
                className="view-all-link"
                onClick={() => {
                  setCategoriesOpen(false);
                  setMobileMenuOpen(false);
                }}
              >
                View All →
              </Link>
            </div>

            <div className="dropdown-grid">
              {categories.map((category) => (
                <button
                  key={category.name}
                  className="dropdown-category"
                  onClick={() => openCategory(category.name)}
                >
                  <div className="dropdown-category-icon">{category.icon}</div>
                  <div className="dropdown-category-info">
                    <strong>{category.name}</strong>
                    <span>{category.description}</span>
                  </div>
                  <span className="dropdown-arrow">→</span>
                </button>
              ))}
            </div>
          </div>
        </li>

        <li>
          <Link
            to="/contact"
            className={location.pathname === "/contact" ? "active-nav-link" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact
          </Link>
        </li>
      </ul>

      <div className="right">
        <div className="search-box" ref={searchBoxRef}>
          <div className="search-controls">
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search phones, shoes, watches..."
              value={search}
              onChange={handleSearchChange}
              onFocus={() => setShowSearchPanel(true)}
              onKeyDown={handleSearchKeyDown}
            />
            <button
              className="search-submit"
              type="button"
              aria-label="Search"
              onClick={handleSearchSubmit}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </button>
          </div>

          {showSearchPanel && searchText ? (
            <div className="suggestions">
              {suggestions.length > 0 ? (
                suggestions.map((item) => (
                  <div
                    key={item.id}
                    className="suggestion-item"
                    onClick={() => openProduct(item.name)}
                  >
                    <span>🔍</span>
                    <span className="suggestion-text">{item.name}</span>
                  </div>
                ))
              ) : (
                <div className="suggestion-item not-found">
                  ❌ No Products Found
                </div>
              )}
            </div>
          ) : (
            showSearchPanel && (
              <div className="suggestions search-discovery-panel">
                {recentSearches.length > 0 && (
                  <>
                    <div className="suggestion-heading">Recent searches</div>
                    {recentSearches.map((item) => (
                      <div
                        key={item}
                        className="suggestion-item"
                        onMouseDown={() => {
                          setSearch(item);
                          saveSearch(item);
                          setShowSearchPanel(false);
                          navigate(`/shop?search=${encodeURIComponent(item)}`);
                        }}
                      >
                        ↻ {item}
                      </div>
                    ))}
                  </>
                )}

                <div className="suggestion-heading">Popular searches</div>
                {["smartphone", "shoes", "watches", "laptops"].map((item) => (
                  <div
                    key={item}
                    className="suggestion-item"
                    onMouseDown={() => {
                      setSearch(item);
                      saveSearch(item);
                      setShowSearchPanel(false);
                      navigate(`/shop?search=${encodeURIComponent(item)}`);
                    }}
                  >
                    🔥 {item}
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <button
          className="wishlist-nav-btn"
          type="button"
          aria-label={`Wishlist${
            wishlistCount > 0 ? `, ${wishlistCount} items` : ""
          }`}
          onClick={() => navigate("/wishlist")}
        >
          <span className="nav-icon-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
            {wishlistCount > 0 && (
              <span className="wishlist-count">{wishlistCount}</span>
            )}
          </span>
          <span className="nav-action-copy">
            <strong>Wishlist</strong>
            <small>
              {wishlistCount} {wishlistCount === 1 ? "item" : "items"}
            </small>
          </span>
        </button>

        <button
          className="cart-nav-btn"
          type="button"
          aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
          onClick={() => navigate("/cart")}
        >
          <span className="nav-icon-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3h2l2.2 12.2a2 2 0 0 0 2 1.7h8.9a2 2 0 0 0 2-1.6L22 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </span>
          <span className="nav-action-copy">
            <strong>Cart</strong>
            <small>
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </small>
          </span>
        </button>

        <label className="theme-switcher">
          <span className="sr-only">Theme</span>
          <select
            value={theme}
            aria-label="Choose theme"
            onChange={(event) => setTheme(event.target.value)}
          >
            <option value="dark">☾ Dark</option>
            <option value="light">☀ Light</option>
          </select>
        </label>

        {user ? (
          <button
            className="profile-btn"
            type="button"
            onClick={() => navigate("/profile")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
            </svg>
            <span className="account-copy">
              <strong>{user.name.split(" ")[0]}</strong>
              <small>My Account</small>
            </span>
          </button>
        ) : (
          <Link
            to="/login"
            className="login-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
            </svg>
            <span className="account-copy">
              <strong>Sign In</strong>
              <small>Account</small>
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;