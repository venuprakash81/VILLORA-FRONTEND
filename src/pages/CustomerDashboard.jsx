
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

import {
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  Package,
  Truck,
  LogOut,
  X,
  Plus,
  RefreshCw,
  ChevronRight,
  MapPin,
  ShoppingBag,
  LayoutDashboard
} from "lucide-react";

import "./CustomerDashboard.css";

const API = "https://villora-backend.onrender.com/api/products/all";
const SERVER = "https://villora-backend.onrender.com";

const ADDITIONAL_CHARGE_PERCENT = 10;

const getFinalPrice = (price) => {
  const basePrice = Number(price || 0);
  return basePrice + (basePrice * ADDITIONAL_CHARGE_PERCENT) / 100;
};

// Dashboard navigation - removed Product Details,
// Checkout and Online Payments.
const customerPages = [
  {
    name: "View All Products",
    path: "/customer/products",
    icon: ShoppingBag
  },
  {
    name: "Add to Cart",
    path: "/customer/cart",
    icon: ShoppingCart
  },
  {
    name: "My Orders",
    path: "/customer/orders",
    icon: Package
  },
  {
    name: "Track Delivery",
    path: "/customer/track-order",
    icon: Truck
  },
  {
    name: "My Profile",
    path: "/customer/profile",
    icon: UserRound
  }
];

function CustomerDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cart, setCart] = useState([]);

  // LOAD CUSTOMER PROFILE
  useEffect(() => {
    const loadCustomer = () => {
      try {
        const data = localStorage.getItem("customer");
        setCustomer(data ? JSON.parse(data) : null);
      } catch (err) {
        console.error("Customer loading error:", err);
        setCustomer(null);
      }
    };

    loadCustomer();

    window.addEventListener("customerProfileUpdated", loadCustomer);
    window.addEventListener("storage", loadCustomer);

    return () => {
      window.removeEventListener("customerProfileUpdated", loadCustomer);
      window.removeEventListener("storage", loadCustomer);
    };
  }, []);

  // CUSTOMER ID
  const customerId = customer?.id || customer?.customerId;

  // CUSTOMER-SPECIFIC CART KEY
  const cartKey = customerId
    ? `viloraCart_${customerId}`
    : null;

  // LOAD CUSTOMER CART
  useEffect(() => {
    if (!cartKey) {
      setCart([]);
      return;
    }

    try {
      const savedCart = localStorage.getItem(cartKey);
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];

      setCart(Array.isArray(parsedCart) ? parsedCart : []);
    } catch (err) {
      console.error("Cart loading error:", err);
      setCart([]);
    }
  }, [cartKey]);

  // SAVE CUSTOMER CART
  useEffect(() => {
    if (!cartKey) return;

    localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [cart, cartKey]);

  // CART COUNT
  const cartCount = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );
  }, [cart]);

  // ORIGINAL CART SUBTOTAL - INTERNAL CALCULATION
  const cartSubtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) =>
        sum +
        Number(item.price || 0) *
          Number(item.quantity || 0),
      0
    );
  }, [cart]);

  // ADDITIONAL CHARGE
  const cartAdditionalCharge = useMemo(() => {
    return (
      cartSubtotal * ADDITIONAL_CHARGE_PERCENT
    ) / 100;
  }, [cartSubtotal]);

  // FINAL CART TOTAL
  const cartTotal = cartSubtotal + cartAdditionalCharge;

  // LOAD PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API);

      setProducts(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Product loading error:", err);

      setError(
        "Unable to load products. Please check your backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // IMAGE URL
  const getImage = (url) => {
    if (!url) return "";

    if (
      url.startsWith("http://") ||
      url.startsWith("https://")
    ) {
      return url;
    }

    return `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // CUSTOMER IMAGE
  const profileImage =
    customer?.photoUrl ||
    customer?.profileImage ||
    customer?.imageUrl ||
    customer?.profilePicture;

  // CUSTOMER NAME
  const customerName =
    customer?.fullName ||
    customer?.customerName ||
    customer?.name ||
    "Customer";

  // CATEGORIES
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      )
    ];
  }, [products]);

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All" ||
        product.category === category;

      const term = search.toLowerCase().trim();

      const matchesSearch = [
        product.productName,
        product.category,
        product.shopName,
        product.description
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  // ADD TO CART
  const addToCart = (product) => {
    if (!customerId) {
      alert("Please login to add products to cart.");
      navigate("/customer/login");
      return;
    }

    const stock = Number(product.stock || 0);

    if (stock <= 0) {
      alert("Product is out of stock.");
      return;
    }

    const existing = cart.find(
      (item) => String(item.id) === String(product.id)
    );

    if (
      existing &&
      Number(existing.quantity || 0) >= stock
    ) {
      alert("Maximum available stock reached.");
      return;
    }

    setCart((previous) => {
      const found = previous.find(
        (item) => String(item.id) === String(product.id)
      );

      if (found) {
        return previous.map((item) =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + 1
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

          // Original price stays internal for cart calculations.
          price: Number(product.price || 0),

          // Final price is calculated separately.
          stock,
          imageUrl: product.imageUrl,
          unit: product.unit,
          shopName: product.shopName,
          ownerName: product.ownerName || product.shopName || "",
          ownerEmail: product.ownerEmail || "",
          ownerId: product.ownerId,
          quantity: 1,
          customerId
        }
      ];
    });

    alert(`${product.productName} added to your cart!`);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("customer");
    setCustomer(null);
    setCart([]);
    navigate("/customer/login");
  };

  // SCROLL TO PRODUCTS
  const scrollToProducts = () => {
    document
      .getElementById("products-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="vilora-layout">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="vilora-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`vilora-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="vilora-logo">
          <div className="logo-icon">
            <ShoppingCart size={25} />
          </div>

          <div>
            <h2>VILORA</h2>
            <span>Digital Marketplace</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        {/* PROFILE */}
        <div className="vilora-user-card">
          <div className="vilora-avatar">
            {profileImage ? (
              <img
                src={getImage(profileImage)}
                alt="Customer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <UserRound size={27} />
            )}
          </div>

          <div className="vilora-user-info">
            <strong>Hello, {customerName}</strong>

            <span>
              <i /> Customer Account
            </span>
          </div>
        </div>

        <div className="sidebar-label">
          CUSTOMER MENU
        </div>

        {/* NAVIGATION */}
        <nav className="vilora-navigation">
          <Link
            to="/customer/dashboard"
            className="vilora-nav-home"
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard Home</span>
          </Link>

          {customerPages.map(({ name, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="vilora-nav-link"
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{name}</span>

              {name === "Add to Cart" && cartCount > 0 && (
                <small>{cartCount}</small>
              )}
            </Link>
          ))}
        </nav>

        <button className="vilora-logout" onClick={logout}>
          <LogOut size={19} />
          Logout
        </button>

        <div className="sidebar-footer">
          <ShoppingBag size={18} />
          <span>Shop Local. Shop Smart.</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="vilora-main">

        {/* TOPBAR */}
        <header className="vilora-topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={25} />
          </button>

          <div className="vilora-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search products, shops..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>

          <div className="vilora-delivery">
            <MapPin size={20} />

            <div>
              <small>Deliver to</small>
              <strong>
                {customer?.address || "Your Location"}
              </strong>
            </div>
          </div>

          <button
            className="vilora-cart-top"
            onClick={() => navigate("/customer/cart")}
            title="Shopping Cart"
          >
            <ShoppingCart size={22} />

            {cartCount > 0 && (
              <span>{cartCount}</span>
            )}
          </button>

          <button
            className="vilora-profile-top"
            onClick={() => navigate("/customer/profile")}
            title="My Profile"
          >
            {profileImage ? (
              <img
                src={getImage(profileImage)}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <UserRound size={23} />
            )}
          </button>
        </header>

        <div className="vilora-content">

          {/* WELCOME BANNER */}
          <section className="vilora-banner">
            <div className="banner-text">
              <span>WELCOME TO VILORA</span>

              <h1>Hello, {customerName}! 👋</h1>

              <p>
                Discover quality products from your favourite
                local shops. Shop easily and get them delivered
                to your doorstep.
              </p>

              <button onClick={scrollToProducts}>
                Start Shopping
                <ChevronRight size={19} />
              </button>
            </div>

            <div className="banner-image">
              <ShoppingBag size={115} />
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section className="vilora-quick-section">
            <div className="vilora-heading">
              <div>
                <h2>Quick Access</h2>
                <p>Manage your shopping activities</p>
              </div>
            </div>

            <div className="vilora-quick-grid">
              {customerPages.map(({ name, path, icon: Icon }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="vilora-quick-card"
                >
                  <div className="quick-icon">
                    <Icon size={24} />
                  </div>

                  <span>{name}</span>

                  <ChevronRight
                    size={16}
                    className="quick-arrow"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* CATEGORIES */}
          <section className="vilora-section">
            <div className="vilora-heading">
              <div>
                <h2>Shop by Categories</h2>
                <p>Find products from different categories</p>
              </div>
            </div>

            <div className="vilora-categories">
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item ? "category-active" : ""
                  }
                  onClick={() => {
                    setCategory(item);
                    scrollToProducts();
                  }}
                >
                  <ShoppingBag size={17} />
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* PRODUCTS */}
          <section
            className="vilora-section"
            id="products-section"
          >
            <div className="vilora-heading">
              <div>
                <h2>All Products</h2>
                <p>
                  Explore quality products available on VILORA.
                  All displayed prices include applicable charges.
                </p>
              </div>

              <button
                className="vilora-refresh"
                onClick={fetchProducts}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="vilora-message">
                <RefreshCw className="spin" size={30} />
                <p>Loading products...</p>
              </div>
            ) : error ? (
              <div className="vilora-message error-message">
                <p>{error}</p>

                <button onClick={fetchProducts}>
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="vilora-message">
                <ShoppingBag size={40} />
                <h3>No Products Found</h3>
                <p>
                  Try another product name or category.
                </p>
              </div>
            ) : (
              <div className="vilora-product-grid">
                {filteredProducts.map((product) => {
                  const originalPrice = Number(product.price || 0);
                  const finalPrice = getFinalPrice(originalPrice);

                  return (
                    <article
                      className="vilora-product-card"
                      key={product.id}
                    >
                      <div
                        className="product-image"
                        onClick={() =>
                          navigate(
                            "/customer/product-details",
                            { state: { product } }
                          )
                        }
                      >
                        {product.imageUrl ? (
                          <img
                            src={getImage(product.imageUrl)}
                            alt={product.productName}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="no-product-image">
                            <ShoppingBag size={40} />
                            <span>No Image</span>
                          </div>
                        )}

                        <span className="stock-label">
                          {Number(product.stock) > 0
                            ? `${product.stock} Available`
                            : "Out of Stock"}
                        </span>
                      </div>

                      <div className="product-details">
                        <small>
                          {product.category || "General"}
                        </small>

                        <h3>{product.productName}</h3>

                        <p className="product-shop">
                          <ShoppingBag size={14} />
                          {product.shopName || "Local Shop"}
                        </p>

                        {/* ONLY FINAL PRICE IS DISPLAYED */}
                        <div className="product-price">
                          <strong>
                            ₹{finalPrice.toFixed(2)}
                          </strong>

                          <span>
                            / {product.unit || "piece"}
                          </span>
                        </div>

                        <p className="product-description">
                          {product.description ||
                            "Quality local product."}
                        </p>

                        <button
                          className="add-cart-button"
                          disabled={
                            Number(product.stock) <= 0 ||
                            !customerId
                          }
                          onClick={() => addToCart(product)}
                        >
                          <Plus size={18} />
                          Add to Cart
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* CART SUMMARY */}
          {cartCount > 0 && (
            <section className="vilora-cart-summary">
              <div>
                <strong>
                  {cartCount} Products in Your Cart
                </strong>

                <span>
                  Total: ₹{cartTotal.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => navigate("/customer/cart")}
              >
                Go to Cart
                <ChevronRight size={18} />
              </button>
            </section>
          )}

          {/* FOOTER */}
          <footer className="vilora-footer">
            <h2>VILORA</h2>

            <p>
              Local Shops. One Digital Marketplace.
            </p>

            <span>
              © 2026 VILORA. All Rights Reserved.
            </span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
