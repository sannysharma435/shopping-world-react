import { Link } from "react-router-dom";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-left">
        <div className="hero-badge">
          <span className="hero-badge-dot"></span>
          🔥 NEW SEASON MEGA SALE • UP TO 50% OFF
        </div>

        <h1>
          Elevate Your <span>Everyday Style</span> & Tech.
        </h1>

        <p>
          Discover handpicked electronics, trending fashion, premium footwear,
          and smart wearables—delivered fast with zero hassle.
        </p>

        <div className="hero-cta-group">
          <Link to="/shop" className="hero-shop-link">
            Explore Collection →
          </Link>

          <Link to="/categories" className="hero-secondary-link">
            Browse Categories
          </Link>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-item">
            <strong>50K+</strong>
            <span>Happy Shoppers</span>
          </div>
          <div className="hero-stat-divider"></div>
          <div className="hero-stat-item">
            <strong>4.9 ★</strong>
            <span>Customer Rating</span>
          </div>
          <div className="hero-stat-divider"></div>
          <div className="hero-stat-item">
            <strong>Free</strong>
            <span>Express Delivery</span>
          </div>
        </div>
      </div>

      <div className="hero-right">
        <div className="hero-circle">
          <Link
            to="/shop?category=Electronics%20%26%20Gadgets"
            className="hero-float-card card-top"
          >
            <span className="float-icon">🎧</span>
            <div>
              <strong>Pro Wireless Audio</strong>
              <small>Up to 40% Off</small>
            </div>
          </Link>

          <Link
            to="/shop?category=Footwear"
            className="hero-float-card card-center"
          >
            <div className="center-visual">👟</div>
            <div className="center-details">
              <span className="center-tag">TRENDING DROP</span>
              <strong>Air Edition Sneakers</strong>
              <div className="center-price-row">
                <span>₹2,499</span>
                <small>⭐ 4.9</small>
              </div>
            </div>
          </Link>

          <Link
            to="/shop?category=Watches%20%26%20Wearables"
            className="hero-float-card card-bottom"
          >
            <span className="float-icon">⌚</span>
            <div>
              <strong>Smart Series X</strong>
              <small>Best Seller</small>
            </div>
          </Link>

          <div className="hero-float-pill">
            ⚡ Instant Checkout & AI Assistant
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;