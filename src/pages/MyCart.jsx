
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShoppingCart,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  Store,
  ShoppingBag,
  MapPin,
  ShieldCheck,
  Truck,
  Tag,
  UserRound
} from "lucide-react";

import "./MyCart.css";

const SERVER = "https://villora-backend.onrender.com";
const ADDITIONAL_CHARGE_PERCENT = 10;

const calculateAdditionalCharge = (amount) =>
  Number((Number(amount || 0) * ADDITIONAL_CHARGE_PERCENT / 100).toFixed(2));

function MyCart() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // LOAD LOGGED-IN CUSTOMER
  useEffect(() => {
    const loadCustomer = () => {
      try {
        const data = localStorage.getItem("customer");
        setCustomer(data ? JSON.parse(data) : null);
      } catch {
        setCustomer(null);
      }
    };

    loadCustomer();

    window.addEventListener("storage", loadCustomer);

    return () => {
      window.removeEventListener("storage", loadCustomer);
    };
  }, []);

  // CUSTOMER ID
  const customerId = customer?.id || customer?.customerId;

  // UNIQUE CART KEY
  const cartKey = customerId
    ? `viloraCart_${customerId}`
    : null;

  // LOAD ONLY THIS CUSTOMER'S CART
  useEffect(() => {
    if (!customerId || !cartKey) {
      setCart([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const savedCart = localStorage.getItem(cartKey);
      const parsedCart = savedCart
        ? JSON.parse(savedCart)
        : [];

      setCart(
        Array.isArray(parsedCart) ? parsedCart : []
      );
    } catch (error) {
      console.error("Cart loading error:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [customerId, cartKey]);

  // SAVE ONLY THIS CUSTOMER'S CART
  useEffect(() => {
    if (!cartKey || loading) return;

    localStorage.setItem(
      cartKey,
      JSON.stringify(cart)
    );
  }, [cart, cartKey, loading]);

  // IMAGE URL
  const getImage = (imageUrl) => {
    if (!imageUrl) return "";

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${SERVER}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // INCREASE / DECREASE QUANTITY
  const updateQuantity = (id, change) => {
    setCart(previous =>
      previous.map(item => {
        if (String(item.id) !== String(id)) {
          return item;
        }

        const currentQuantity = Number(item.quantity || 1);
        const newQuantity = currentQuantity + change;
        const stock = Number(item.stock || 0);

        if (newQuantity < 1) {
          return item;
        }

        if (newQuantity > stock) {
          alert("Maximum available stock reached.");
          return item;
        }

        return {
          ...item,
          quantity: newQuantity
        };
      })
    );
  };

  // REMOVE PRODUCT
  const removeItem = (id) => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this product?"
    );

    if (!confirmRemove) return;

    setCart(previous =>
      previous.filter(
        item => String(item.id) !== String(id)
      )
    );
  };

  // CLEAR CART
  const clearCart = () => {
    if (
      window.confirm(
        "Are you sure you want to clear your cart?"
      )
    ) {
      setCart([]);
    }
  };

  // ORIGINAL PRODUCT SUBTOTAL
  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(item.price || 0) *
        Number(item.quantity || 0),
      0
    );
  }, [cart]);

  // ADDITIONAL 10% CHARGE
  const additionalCharge = useMemo(
    () => calculateAdditionalCharge(subtotal),
    [subtotal]
  );

  // TOTAL ITEMS
  const itemCount = cart.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0),
    0
  );

  const deliveryCharge = 0;

  // FINAL TOTAL
  const total = Number(
    (subtotal + additionalCharge + deliveryCharge).toFixed(2)
  );

  // CHECKOUT
  const proceedToCheckout = () => {
    if (!customerId) {
      alert("Please login to continue.");
      navigate("/customer/login");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    navigate("/customer/checkout", {
      state: {
        customerId,
        cart,
        subtotal,
        additionalCharge,
        additionalChargePercent: ADDITIONAL_CHARGE_PERCENT,
        deliveryCharge,
        total
      }
    });
  };

  // LOGIN CHECK
  if (!customerId) {
    return (
      <div className="mc-page">
        <div className="mc-empty">
          <UserRound size={55} />
          <h2>Please Login First</h2>
          <p>Login to view your personal shopping cart.</p>

          <button
            onClick={() => navigate("/customer/login")}
          >
            Customer Login
          </button>
        </div>
      </div>
    );
  }

  // LOADING
  if (loading) {
    return (
      <div className="mc-page">
        <div className="mc-empty">
          <ShoppingCart size={45} />
          <h2>Loading Your Cart...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="mc-page">

      {/* HEADER */}
      <header className="mc-header">

        <div
          className="mc-logo"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ShoppingCart size={28} />

          <div>
            <h2>VILORA</h2>
            <span>
              Local Shops. One Digital Marketplace.
            </span>
          </div>
        </div>

        <button
          className="mc-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={17} />
          Continue Shopping
        </button>

      </header>

      <main className="mc-container">

        {/* TITLE */}
        <div className="mc-title">

          <div>
            <span>YOUR SHOPPING</span>
            <h1>My Shopping Cart</h1>
            <p>
              Hello, {customer?.fullName || "Customer"}!
              You have {itemCount} items in your cart.
            </p>
          </div>

          <div className="mc-title-icon">
            <ShoppingCart size={30} />
          </div>

        </div>

        {/* EMPTY CART */}
        {cart.length === 0 ? (

          <div className="mc-empty">

            <div className="mc-empty-icon">
              <ShoppingBag size={55} />
            </div>

            <h2>Your cart is empty!</h2>

            <p>
              You haven't added any products yet.
              Discover products from your favourite local shops.
            </p>

            <button
              onClick={() => navigate("/customer/products")}
            >
              Start Shopping
            </button>

          </div>

        ) : (

          <div className="mc-layout">

            {/* CART PRODUCTS */}
            <section className="mc-products">

              <div className="mc-products-heading">

                <div>
                  <h2>Cart Items</h2>
                  <p>{itemCount} items selected</p>
                </div>

                <button
                  className="mc-clear"
                  onClick={clearCart}
                >
                  <Trash2 size={16} />
                  Clear Cart
                </button>

              </div>

              {/* PRODUCT LIST */}
              {cart.map(item => {

                const basePrice = Number(item.price || 0);
                const finalUnitPrice = Number(
                  (basePrice * 1.10).toFixed(2)
                );

                const lineTotal = Number(
                  (finalUnitPrice * Number(item.quantity || 0)).toFixed(2)
                );

                return (
                  <article
                    className="mc-product"
                    key={item.id}
                  >

                    {/* IMAGE */}
                    <div className="mc-product-image">

                      {item.imageUrl ? (
                        <img
                          src={getImage(item.imageUrl)}
                          alt={item.productName}
                          onError={e => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <ShoppingBag size={40} />
                      )}

                    </div>

                    {/* DETAILS */}
                    <div className="mc-product-details">

                      <span className="mc-category">
                        {item.category || "General"}
                      </span>

                      <h3>{item.productName}</h3>

                      <p className="mc-shop">
                        <Store size={14} />
                        {item.shopName || "Local Shop"}
                      </p>

                      <p className="mc-stock">
                        {Number(item.stock) > 0
                          ? `${item.stock} available`
                          : "Out of stock"}
                      </p>

                      <div className="mc-price">
                        ₹{finalUnitPrice.toFixed(2)}
                        <span>
                          / {item.unit || "piece"}
                        </span>
                      </div>

                      {/* MOBILE CONTROLS */}
                      <div className="mc-mobile-controls">

                        <div className="mc-quantity">

                          <button
                            onClick={() =>
                              updateQuantity(item.id, -1)
                            }
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={15} />
                          </button>

                          <strong>{item.quantity}</strong>

                          <button
                            onClick={() =>
                              updateQuantity(item.id, 1)
                            }
                            disabled={
                              item.quantity >= Number(item.stock)
                            }
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <button
                          className="mc-remove"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>

                      </div>

                    </div>

                    {/* DESKTOP CONTROLS */}
                    <div className="mc-product-right">

                      <strong className="mc-line-total">
                        ₹{lineTotal.toFixed(2)}
                      </strong>

                      <div className="mc-quantity">

                        <button
                          onClick={() =>
                            updateQuantity(item.id, -1)
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={15} />
                        </button>

                        <strong>{item.quantity}</strong>

                        <button
                          onClick={() =>
                            updateQuantity(item.id, 1)
                          }
                          disabled={
                            item.quantity >= Number(item.stock)
                          }
                        >
                          <Plus size={15} />
                        </button>

                      </div>

                      <button
                        className="mc-remove"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>

                    </div>

                  </article>
                );
              })}

              <button
                className="mc-continue"
                onClick={() => navigate("/customer/products")}
              >
                <ArrowLeft size={17} />
                Continue Shopping
              </button>

            </section>

            {/* ORDER SUMMARY */}
            <aside className="mc-summary">

              <h2>Order Summary</h2>

              <div className="mc-summary-items">

                <div>
                  <span>Products ({itemCount} items)</span>
                  <strong>₹{subtotal.toFixed(2)}</strong>
                </div>

                <div>
                  <span>Additional Charge (10%)</span>
                  <strong>₹{additionalCharge.toFixed(2)}</strong>
                </div>

                <div>
                  <span>Delivery Charge</span>
                  <strong className="mc-free">FREE*</strong>
                </div>

              </div>

              <div className="mc-total">
                <span>Total Amount</span>
                <strong>₹{total.toFixed(2)}</strong>
              </div>

              <button
                className="mc-checkout"
                onClick={proceedToCheckout}
              >
                Proceed to Checkout
                <ShoppingCart size={18} />
              </button>

              <div className="mc-benefits">

                <div>
                  <ShieldCheck size={20} />
                  <span>Secure Shopping</span>
                </div>

                <div>
                  <Truck size={20} />
                  <span>Local Shop Delivery</span>
                </div>

                <div>
                  <Tag size={20} />
                  <span>Local Shopping Deals</span>
                </div>

              </div>

              <div className="mc-delivery-note">
                <MapPin size={19} />

                <p>
                  Final delivery availability and charges
                  will be confirmed during checkout.
                </p>
              </div>

            </aside>

          </div>
        )}

      </main>

    </div>
  );
}

export default MyCart;
