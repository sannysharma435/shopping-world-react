import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Categories.css";
import {
  categories,
  normalizeCategory
} from "../data/categories";

const API_URL =
  "https://shopping-world-react.onrender.com/api/products";

function Categories() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid products data");
        }

        setProducts(data);
      } catch (error) {
        console.error("CATEGORY FETCH ERROR:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const getProductCount = (category) => {
    return products.filter((product) =>
      category.products.some(
        (categoryName) =>
          normalizeCategory(categoryName) ===
          normalizeCategory(product.category)
      )
    ).length;
  };

  const openCategory = (categoryName) => {
    navigate(
      `/shop?category=${encodeURIComponent(categoryName)}`
    );
  };

  if (loading) {
    return (
      <section className="categories-page">
        <h1>Shop By Category</h1>
        <p>Loading categories...</p>
      </section>
    );
  }

  return (
    <section className="categories-page">

      <div className="categories-heading">

        <span>
          SHOPPING WORLD
        </span>

        <h1>
          Shop By Category
        </h1>

        <p>
          Explore products across every part of
          your lifestyle
        </p>

      </div>

      <div className="category-grid">

        {categories.map((category) => {

          const productCount =
            getProductCount(category);

          return (
            <div
              className="category-card"
              key={category.name}
              onClick={() =>
                openCategory(category.name)
              }
            >

              <div className="category-icon">
                {category.icon}
              </div>

              <h2>
                {category.name}
              </h2>

              <p>
                {category.description}
              </p>

              <span className="category-product-count">
                {productCount} Products
              </span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openCategory(category.name);
                }}
              >
                Explore Category →
              </button>

            </div>
          );
        })}

      </div>

    </section>
  );
}

export default Categories;