
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  ShoppingCart,
  ArrowLeft,
  Plus,
  Minus,
  Store,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  UserRound,
  Tag
} from "lucide-react";

import "./CustomerProductDetails.css";

const SERVER = "https://villora-backend.onrender.com";
const ADDITIONAL_CHARGE_PERCENT = 10;

// FINAL PRICE INCLUDING 10%
const getFinalPrice = (price) => {
  const basePrice = Number(price || 0);

  return basePrice +
    (basePrice * ADDITIONAL_CHARGE_PERCENT) / 100;
};

function CustomerProductDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  const [customer, setCustomer] = useState(null);
  const product = location.state?.product || null;

  const [cart, setCart] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // LOAD CUSTOMER
  useEffect(() => {
    try {
      const data = localStorage.getItem("customer");
      setCustomer(data ? JSON.parse(data) : null);
    } catch {
      setCustomer(null);
    }
  }, []);

  const customerId = customer?.id || customer?.customerId;

  // CUSTOMER CART KEY
  const cartKey = customerId
    ? `viloraCart_${customerId}`
    : null;

  // LOAD CART
  useEffect(() => {
    if (!cartKey) {
      setCart([]);
      setLoading(false);
      return;
    }

    try {
      const savedCart = localStorage.getItem(cartKey);
      const parsedCart = savedCart
        ? JSON.parse(savedCart)
        : [];

      setCart(Array.isArray(parsedCart) ? parsedCart : []);
    } catch (error) {
      console.error("Cart loading error:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [cartKey]);

  // SAVE CART
  useEffect(() => {
    if (!cartKey || loading) return;

    localStorage.setItem(
      cartKey,
      JSON.stringify(cart)
    );
  }, [cart, cartKey, loading]);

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

  // PROFILE IMAGE
  const profileImage =
    customer?.photoUrl ||
    customer?.profileImage ||
    customer?.imageUrl ||
    customer?.profilePicture;

  // CART COUNT
  const cartCount = cart.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0),
    0
  );

  // ADD TO CART
  const addToCart = () => {
    if (!customerId) {
      alert("Please login first.");
      navigate("/customer/login");
      return;
    }

    if (!product) return;

    const stock = Number(product.stock || 0);

    if (stock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    if (quantity > stock) {
      alert("Selected quantity exceeds available stock.");
      return;
    }

    const existing = cart.find(
      item => String(item.id) === String(product.id)
    );

    if (
      existing &&
      Number(existing.quantity || 0) + quantity > stock
    ) {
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
                quantity:
                  Number(item.quantity || 0) + quantity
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

          // Original price retained internally.
          price: Number(product.price || 0),

          stock,
          imageUrl: product.imageUrl,
          unit: product.unit,
          shopName: product.shopName,
          ownerName: product.ownerName || product.shopName || "",
          ownerEmail: product.ownerEmail || "",
          ownerId: product.ownerId,
          customerId,
          quantity
        }
      ];
    });

    alert(`${product.productName} added to your cart!`);
  };

  // INCREASE QUANTITY
  const increaseQuantity = () => {
    if (quantity >= Number(product?.stock || 0)) {
      alert("Maximum available stock reached.");
      return;
    }

    setQuantity(previous => previous + 1);
  };

  // DECREASE QUANTITY
  const decreaseQuantity = () => {
    setQuantity(previous =>
      previous > 1 ? previous - 1 : 1
    );
  };

  // BUY NOW
  const buyNow = () => {
    if (!customerId) {
      alert("Please login first.");
      navigate("/customer/login");
      return;
    }

    if (!product || Number(product.stock) <= 0) {
      alert("Product is out of stock.");
      return;
    }

    if (quantity > Number(product.stock)) {
      alert("Selected quantity exceeds available stock.");
      return;
    }

    const originalPrice = Number(product.price || 0);
    const finalPrice = getFinalPrice(originalPrice);

    navigate("/customer/checkout", {
      state: {
        customerId,

        cart: [{
          id: product.id,
          productName: product.productName,
          category: product.category,
          description: product.description,

          // Internal base price; checkout applies 10%.
          price: originalPrice,

          stock: Number(product.stock),
          imageUrl: product.imageUrl,
          unit: product.unit,
          shopName: product.shopName,
          ownerName: product.ownerName || product.shopName || "",
          ownerEmail: product.ownerEmail || "",
          ownerId: product.ownerId,
          customerId,
          quantity
        }],

        // Final customer-facing amounts.
        subtotal: originalPrice * quantity,
        additionalCharge:
          (originalPrice * quantity * ADDITIONAL_CHARGE_PERCENT) / 100,
        total: finalPrice * quantity,

        additionalChargePercent: ADDITIONAL_CHARGE_PERCENT
      }
    });
  };

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="cpd-page">
        <div className="cpd-empty">
          <Package size={55} />

          <h2>Product Not Found</h2>

          <p>
            Please select a product from the products page.
          </p>

          <button
            onClick={() => navigate("/customer/products")}
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const stock = Number(product.stock || 0);
  const originalPrice = Number(product.price || 0);

  // 10% INCREASE
  const finalPrice = getFinalPrice(originalPrice);

  // FINAL TOTAL BASED ON QUANTITY
  const totalPrice = finalPrice * quantity;

  return (
    <div className="cpd-page">

      {/* HEADER */}
      <header className="cpd-header">

        <div
          className="cpd-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ShoppingBag size={28} />

          <div>
            <h2>VILORA</h2>
            <span>Digital Marketplace</span>
          </div>
        </div>

        <div className="cpd-header-right">

          <button
            className="cpd-cart-button"
            onClick={() => navigate("/customer/cart")}
          >
            <ShoppingCart size={21} />
            Cart

            {cartCount > 0 && (
              <span>{cartCount}</span>
            )}
          </button>

          <button
            className="cpd-profile"
            onClick={() => navigate("/customer/profile")}
          >
            {profileImage ? (
              <img
                src={getImage(profileImage)}
                alt="Profile"
              />
            ) : (
              <UserRound size={22} />
            )}
          </button>

        </div>
      </header>

      {/* MAIN */}
      <main className="cpd-container">

        {/* BACK */}
        <button
          className="cpd-back"
          onClick={() => navigate("/customer/products")}
        >
          <ArrowLeft size={18} />
          Back to Products
        </button>

        {/* BREADCRUMB */}
        <div className="cpd-breadcrumb">
          Home / Products / {product.category || "General"} /
          <strong> {product.productName}</strong>
        </div>

        {/* PRODUCT DETAILS */}
        <section className="cpd-product-layout">

          {/* PRODUCT IMAGE */}
          <div className="cpd-image-section">

            <div className="cpd-main-image">

              {product.imageUrl ? (
                <img
                  src={getImage(product.imageUrl)}
                  alt={product.productName}
                  onError={e => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="cpd-no-image">
                  <ShoppingBag size={80} />
                  <span>No Product Image</span>
                </div>
              )}

              <span
                className={
                  stock > 0
                    ? "cpd-available"
                    : "cpd-unavailable"
                }
              >
                {stock > 0 ? "In Stock" : "Out of Stock"}
              </span>

            </div>

            <div className="cpd-image-caption">
              <ShieldCheck size={17} />
              Quality products from local shops
            </div>

          </div>

          {/* PRODUCT INFORMATION */}
          <div className="cpd-information">

            <span className="cpd-category">
              {product.category || "General"}
            </span>

            <h1>{product.productName}</h1>

            <div className="cpd-shop">
              <Store size={18} />

              <span>
                Sold by <strong>
                  {product.shopName || "Local Shop"}
                </strong>
              </span>
            </div>

            {/* FINAL PRICE ONLY */}
            <div className="cpd-price">
              ₹{finalPrice.toFixed(2)}
              <span> / {product.unit || "piece"}</span>
            </div>

            <div className="cpd-stock-info">
              <Package size={19} />

              {stock > 0
                ? `${stock} units available`
                : "Currently unavailable"}
            </div>

            <div className="cpd-divider" />

            {/* DESCRIPTION */}
            <div className="cpd-description">
              <h3>Product Description</h3>

              <p>
                {product.description ||
                  "This is a quality product available from a local shop on VILORA."}
              </p>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="cpd-details-list">

              <div>
                <span>Product Name</span>
                <strong>{product.productName}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{product.category || "General"}</strong>
              </div>

              <div>
                <span>Shop Name</span>
                <strong>{product.shopName || "Local Shop"}</strong>
              </div>

              <div>
                <span>Unit</span>
                <strong>{product.unit || "Piece"}</strong>
              </div>

            </div>

            <div className="cpd-divider" />

            {/* QUANTITY */}
            <div className="cpd-quantity-section">

              <strong>Select Quantity</strong>

              <div className="cpd-quantity">

                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                >
                  <Minus size={17} />
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={increaseQuantity}
                  disabled={quantity >= stock || stock <= 0}
                >
                  <Plus size={17} />
                </button>

              </div>

            </div>

            {/* FINAL TOTAL */}
            <div className="cpd-total">
              <span>Total Price</span>

              <strong>
                ₹{totalPrice.toFixed(2)}
              </strong>
            </div>

            {/* ACTION BUTTONS */}
            <div className="cpd-actions">

              <button
                className="cpd-add-cart"
                disabled={stock <= 0}
                onClick={addToCart}
              >
                <ShoppingCart size={19} />
                Add to Cart
              </button>

              <button
                className="cpd-buy-now"
                disabled={stock <= 0}
                onClick={buyNow}
              >
                Buy Now
              </button>

            </div>

            {!customerId && (
              <p className="cpd-login-note">
                Please log in to purchase this product.
              </p>
            )}

          </div>

        </section>

        {/* BENEFITS */}
        <section className="cpd-benefits">

          <div>
            <ShieldCheck size={25} />

            <div>
              <strong>Secure Shopping</strong>
              <span>Safe shopping experience</span>
            </div>
          </div>

          <div>
            <Truck size={25} />

            <div>
              <strong>Local Delivery</strong>
              <span>Delivery from nearby shops</span>
            </div>
          </div>

          <div>
            <Tag size={25} />

            <div>
              <strong>Affordable Prices</strong>
              <span>Shop directly from local shops</span>
            </div>
          </div>

          <div>
            <MapPin size={25} />

            <div>
              <strong>Local Marketplace</strong>
              <span>Support village businesses</span>
            </div>
          </div>

        </section>

        {/* FOOTER */}
        <footer className="cpd-footer">
          <h2>VILORA</h2>

          <p>Local Shops. One Digital Marketplace.</p>

          <span>
            © 2026 VILORA. All Rights Reserved.
          </span>
        </footer>

      </main>
    </div>
  );
}

export default CustomerProductDetails;
