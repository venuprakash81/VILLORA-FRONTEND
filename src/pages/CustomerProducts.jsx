
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  Search,
  ShoppingCart,
  ShoppingBag,
  Plus,
  Eye,
  RefreshCw,
  Filter,
  ArrowLeft,
  X,
  UserRound
} from "lucide-react";

import "./CustomerProducts.css";

const API = "https://villora-backend.onrender.com/api/products/all";
const SERVER = "https://villora-backend.onrender.com";
const ADDITIONAL_CHARGE_PERCENT = 10;

// Calculate displayed price with 10% increase
const getFinalPrice = (price) => {
  const basePrice = Number(price || 0);
  return basePrice + (basePrice * ADDITIONAL_CHARGE_PERCENT) / 100;
};

function CustomerProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState([]);

  // CUSTOMER DETAILS
  useEffect(() => {
    try {
      const data = localStorage.getItem("customer");
      setCustomer(data ? JSON.parse(data) : null);
    } catch {
      setCustomer(null);
    }
  }, []);

  const customerId = customer?.id || customer?.customerId;

  // CUSTOMER-SPECIFIC CART
  const cartKey = customerId
    ? `viloraCart_${customerId}`
    : null;

  // LOAD CART
  useEffect(() => {
    if (!cartKey) {
      setCart([]);
      return;
    }

    try {
      const saved = localStorage.getItem(cartKey);
      setCart(saved ? JSON.parse(saved) : []);
    } catch {
      setCart([]);
    }
  }, [cartKey]);

  // SAVE CART
  useEffect(() => {
    if (!cartKey) return;

    localStorage.setItem(
      cartKey,
      JSON.stringify(cart)
    );
  }, [cart, cartKey]);

  // CART COUNT
  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API);

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // IMAGE URL
  const getImage = (url) => {
    if (!url) return null;

    if (
      url.startsWith("http://") ||
      url.startsWith("https://")
    ) {
      return url;
    }

    return `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // CATEGORIES
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        products
          .map(p => p.category)
          .filter(Boolean)
      )
    ];
  }, [products]);

  // SEARCH + CATEGORY + SORT
  const filteredProducts = useMemo(() => {
    let result = products.filter(product => {
      const term = search.toLowerCase().trim();

      const matchesSearch = [
        product.productName,
        product.category,
        product.shopName,
        product.description
      ].some(value =>
        String(value || "")
          .toLowerCase()
          .includes(term)
      );

      const matchesCategory =
        category === "All" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    });

    // Sort using the final price (including 10%)
    if (sort === "low") {
      result.sort(
        (a, b) => getFinalPrice(a.price) - getFinalPrice(b.price)
      );
    }

    if (sort === "high") {
      result.sort(
        (a, b) => getFinalPrice(b.price) - getFinalPrice(a.price)
      );
    }

    if (sort === "name") {
      result.sort((a, b) =>
        String(a.productName || "").localeCompare(
          String(b.productName || "")
        )
      );
    }

    return result;
  }, [products, search, category, sort]);

  // ADD TO CART
  const addToCart = (product) => {
    if (!customerId) {
      alert("Please login first.");
      navigate("/customer/login");
      return;
    }

    const stock = Number(product.stock || 0);

    if (stock <= 0) {
      alert("Product is out of stock.");
      return;
    }

    const existing = cart.find(
      item => String(item.id) === String(product.id)
    );

    if (existing && Number(existing.quantity) >= stock) {
      alert("Maximum available stock reached.");
      return;
    }

    setCart(previous => {
      const found = previous.find(
        item => String(item.id) === String(product.id)
      );

      if (found) {
        return previous.map(item =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                quantity: Number(item.quantity) + 1
              }
            : item
        );
      }

      return [
        ...previous,
        {
          id: product.id,
          productName: product.productName,
          category: product.category,
          description: product.description,

          // Store original price internally.
          // The 10% increase is calculated when displaying totals.
          price: Number(product.price || 0),

          stock,
          imageUrl: product.imageUrl,
          unit: product.unit,
          shopName: product.shopName,
          ownerName: product.ownerName || product.shopName || "",
          ownerEmail: product.ownerEmail || "",
          ownerId: product.ownerId,
          customerId,
          quantity: 1
        }
      ];
    });

    alert(`${product.productName} added to your cart!`);
  };

  // PRODUCT DETAILS
  const viewProduct = (product) => {
    navigate("/customer/product-details", {
      state: { product }
    });
  };

  return (
    <div className="cp-page">

      {/* HEADER */}
      <header className="cp-header">

        <div className="cp-brand">
          <ShoppingBag size={27} />
          <div>
            <h2>VILORA</h2>
            <span>Digital Marketplace</span>
          </div>
        </div>

        <div className="cp-header-actions">

          <button
            onClick={() => navigate("/customer/cart")}
            className="cp-cart-button"
          >
            <ShoppingCart size={21} />
            Cart
            {cartCount > 0 && (
              <span>{cartCount}</span>
            )}
          </button>

          <button
            className="cp-profile"
            onClick={() => navigate("/customer/profile")}
          >
            <UserRound size={21} />
          </button>

        </div>
      </header>

      {/* MAIN */}
      <main className="cp-main">

        {/* BACK BUTTON */}
        <button
          className="cp-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* TITLE */}
        <section className="cp-banner">

          <div>
            <span>VILORA MARKETPLACE</span>
            <h1>Explore All Products</h1>
            <p>
              Discover products from your favourite local shops.
              Shop locally and get everything delivered to your doorstep.
            </p>
          </div>

          <ShoppingBag size={85} />

        </section>

        {/* SEARCH */}
        <section className="cp-search-section">

          <div className="cp-search">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search products, categories, shops..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={18} />
              </button>
            )}
          </div>

          <button
            className="cp-refresh"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </section>

        {/* FILTERS */}
        <section className="cp-filter-section">

          <div className="cp-filter-title">
            <Filter size={19} />
            <strong>Categories</strong>
          </div>

          <div className="cp-categories">

            {categories.map(item => (
              <button
                key={item}
                className={
                  category === item ? "cp-active" : ""
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}

          </div>

          <div className="cp-sort">
            <label htmlFor="cp-sort">Sort by:</label>

            <select
              id="cp-sort"
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="default">Default</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Product Name</option>
            </select>
          </div>

        </section>

        {/* PRODUCT COUNT */}
        <div className="cp-results">
          <div>
            <h2>All Products</h2>
            <p>
              {filteredProducts.length} products available
            </p>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="cp-message">
            <RefreshCw className="cp-spin" size={35} />
            <p>Loading products...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="cp-message cp-error">
            <p>{error}</p>
            <button onClick={fetchProducts}>
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="cp-message">
            <ShoppingBag size={50} />
            <h3>No Products Found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

        {/* PRODUCTS GRID */}
        {!loading && !error && filteredProducts.length > 0 && (

          <section className="cp-grid">

            {filteredProducts.map(product => (

              <article
                className="cp-card"
                key={product.id}
              >

                {/* IMAGE */}
                <div className="cp-image">

                  {product.imageUrl ? (
                    <img
                      src={getImage(product.imageUrl)}
                      alt={product.productName}
                      onError={e => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="cp-no-image">
                      <ShoppingBag size={42} />
                      <span>No Image Available</span>
                    </div>
                  )}

                  <span
                    className={
                      Number(product.stock) > 0
                        ? "cp-stock"
                        : "cp-out-stock"
                    }
                  >
                    {Number(product.stock) > 0
                      ? `${product.stock} Available`
                      : "Out of Stock"}
                  </span>

                </div>

                {/* DETAILS */}
                <div className="cp-details">

                  <span className="cp-category">
                    {product.category || "General"}
                  </span>

                  <h3>{product.productName}</h3>

                  <p className="cp-shop">
                    <ShoppingBag size={15} />
                    {product.shopName || "Local Shop"}
                  </p>

                  <p className="cp-description">
                    {product.description ||
                      "Quality product from a local shop."}
                  </p>

                  {/* UPDATED PRICE WITH 10% INCREASE */}
                  <div className="cp-price">
                    <strong>
                      ₹{getFinalPrice(product.price).toFixed(2)}
                    </strong>

                    <span>
                      / {product.unit || "piece"}
                    </span>
                  </div>

                  {/* BUTTONS */}
                  <div className="cp-buttons">

                    <button
                      className="cp-view"
                      onClick={() => viewProduct(product)}
                    >
                      <Eye size={17} />
                      View
                    </button>

                    <button
                      className="cp-add"
                      disabled={Number(product.stock) <= 0}
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={18} />
                      Add to Cart
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </section>
        )}

        {/* FOOTER */}
        <footer className="cp-footer">
          <h2>VILORA</h2>
          <p>Local Shops. One Digital Marketplace.</p>
          <span>© 2026 VILORA. All Rights Reserved.</span>
        </footer>

      </main>

    </div>
  );
}

export default CustomerProducts;
