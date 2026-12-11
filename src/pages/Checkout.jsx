
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

import {
  ShoppingCart,
  ArrowLeft,
  MapPin,
  UserRound,
  Package,
  ShieldCheck,
  CreditCard,
  Truck,
  CheckCircle
} from "lucide-react";

import "./Checkout.css";

const SERVER = "https://villora-backend.onrender.com";
const ADDITIONAL_CHARGE_PERCENT = 10;
const PAYMENT_METHOD = "ONLINE_UPI";

const calculateAdditionalCharge = (amount) =>
  Number(
    (
      Number(amount || 0) *
      ADDITIONAL_CHARGE_PERCENT / 100
    ).toFixed(2)
  );

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  // ONLINE PAYMENT IS ALWAYS SELECTED
  const [paymentMethod] = useState(PAYMENT_METHOD);

  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD CUSTOMER AND CART
  useEffect(() => {
    try {
      const savedCustomer = JSON.parse(
        localStorage.getItem("customer") || "null"
      );

      const customerId =
        savedCustomer?.id || savedCustomer?.customerId;

      const customerCartKey = customerId
        ? `viloraCart_${customerId}`
        : null;

      const savedCartText =
        (customerCartKey && localStorage.getItem(customerCartKey)) ||
        localStorage.getItem("viloraCart") ||
        "[]";

      const savedCart = JSON.parse(savedCartText);

      const navigationCart = location.state?.cart;

      const selectedCart =
        Array.isArray(navigationCart) && navigationCart.length > 0
          ? navigationCart
          : savedCart;

      setCart(Array.isArray(selectedCart) ? selectedCart : []);
      setCustomer(savedCustomer);

      if (savedCustomer) {
        setFullName(
          savedCustomer.fullName ||
          savedCustomer.customerName ||
          ""
        );

        setEmail(
          savedCustomer.email ||
          savedCustomer.customerEmail ||
          ""
        );

        setPhone(savedCustomer.phone || "");
        setAddress(savedCustomer.address || "");
      }
    } catch (error) {
      console.error(
        "Unable to load checkout information",
        error
      );

      setCart([]);
    }
  }, [location.state]);

  // IMAGE URL
  const getImage = (imageUrl) => {
    if (!imageUrl) return "";

    return imageUrl.startsWith("http")
      ? imageUrl
      : `${SERVER}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // ORIGINAL PRODUCT SUBTOTAL
  const subtotal = useMemo(() => {
    return Number(
      cart.reduce(
        (sum, item) =>
          sum +
          Number(item.price || 0) *
          Number(item.quantity || 0),
        0
      ).toFixed(2)
    );
  }, [cart]);

  // ADDITIONAL 10% CHARGE
  const additionalCharge = useMemo(
    () => calculateAdditionalCharge(subtotal),
    [subtotal]
  );

  // DELIVERY CHARGE
  const deliveryCharge = 0;

  // FINAL CUSTOMER PAYABLE AMOUNT
  const total = Number(
    (
      subtotal +
      additionalCharge +
      deliveryCharge
    ).toFixed(2)
  );

  // PLACE ONLINE ORDER
  const placeOrder = async () => {
    if (loading) return;

    if (!cart.length) {
      alert("Your cart is empty.");
      navigate("/customer/cart");
      return;
    }

    const customerId =
      customer?.id || customer?.customerId;

    if (!customerId) {
      alert("Please log in before placing an order.");
      navigate("/customer/login");
      return;
    }

    if (!fullName.trim()) {
      return alert("Please enter your name.");
    }

    if (!/^[6-9][0-9]{9}$/.test(phone.trim())) {
      return alert(
        "Please enter a valid 10-digit phone number."
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return alert("Please enter a valid email address.");
    }

    if (!address.trim()) {
      return alert("Please enter your delivery address.");
    }

    const invalidStock = cart.find((item) => {
      const quantity = Number(item.quantity);
      const stock = Number(item.stock);

      return (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(stock) ||
        quantity > stock
      );
    });

    if (invalidStock) {
      return alert(
        `Please check available stock for ${invalidStock.productName}.`
      );
    }

    if (total < 1) {
      return alert("Invalid order amount.");
    }

    setLoading(true);

    try {
      // ALWAYS CREATE ONLINE PAYMENT ORDER
      const response = await axios.post(
        `${SERVER}/api/orders/create`,
        {
          customerId: Number(customerId),
          shippingAddress: address.trim(),

          // COD IS NOT ALLOWED
          paymentMethod: PAYMENT_METHOD,

          items: cart.map((item) => ({
            productId: Number(
              item.id || item.productId
            ),
            quantity: Number(item.quantity)
          }))
        }
      );

      const createdOrder = response.data || {};

      if (!createdOrder.orderCode) {
        throw new Error(
          "The server created no order code. Please contact support."
        );
      }

      const serverItems = Array.isArray(createdOrder.items)
        ? createdOrder.items
        : [];

      // ORIGINAL SERVER ORDER AMOUNT
      const serverSubtotal = Number(
        createdOrder.totalAmount ?? subtotal
      );

      if (
        !Number.isFinite(serverSubtotal) ||
        serverSubtotal <= 0
      ) {
        throw new Error("Invalid server order amount.");
      }

      // ADDITIONAL 10%
      const serverAdditionalCharge =
        calculateAdditionalCharge(serverSubtotal);

      // FINAL PAYABLE AMOUNT
      const serverFinalTotal = Number(
        (
          serverSubtotal +
          serverAdditionalCharge +
          deliveryCharge
        ).toFixed(2)
      );

      // SAVE CHECKOUT DETAILS
      const checkoutData = {
        orderCode: createdOrder.orderCode,
        orderId: createdOrder.id,

        customerId: Number(customerId),
        customerName: fullName.trim(),
        email: email.trim().toLowerCase(),
        customerEmail: email.trim().toLowerCase(),
        phone: phone.trim(),

        deliveryAddress: address.trim(),

        // ALWAYS ONLINE UPI
        paymentMethod: PAYMENT_METHOD,

        deliveryInstructions: instructions,

        items: serverItems.map((item) => ({
          id: item.productId,
          productId: item.productId,
          productName: item.productName,
          shopName: item.shopName,
          ownerEmail: item.ownerEmail || "",
          ownerId: item.ownerId || null,
          ownerName: item.ownerName || "",
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 0),
          unit: item.unit,
          imageUrl: item.imageUrl
        })),

        subtotal: serverSubtotal,
        baseSubtotal: serverSubtotal,

        additionalChargePercent:
          ADDITIONAL_CHARGE_PERCENT,

        additionalCharge: serverAdditionalCharge,

        deliveryCharge,

        totalAmount: serverFinalTotal,

        // Used by the payment page
        paymentStatus: "PENDING",
        paymentMode: "ONLINE_UPI"
      };

      localStorage.setItem(
        "viloraCheckout",
        JSON.stringify(checkoutData)
      );

      // CLEAR CART AFTER SUCCESSFUL ORDER CREATION
      localStorage.removeItem("viloraCart");
      localStorage.removeItem(
        `viloraCart_${customerId}`
      );

      // ALWAYS GO TO ONLINE PAYMENT PAGE
      navigate("/customer/payment", {
        replace: true,
        state: {
          orderCode: createdOrder.orderCode,
          paymentMethod: PAYMENT_METHOD,
          subtotal: serverSubtotal,
          baseSubtotal: serverSubtotal,
          additionalCharge: serverAdditionalCharge,
          additionalChargePercent:
            ADDITIONAL_CHARGE_PERCENT,
          totalAmount: serverFinalTotal
        }
      });

    } catch (error) {
      console.error(
        "Online order creation failed:",
        error
      );

      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // EMPTY CART
  if (!cart.length) {
    return (
      <div className="vc-empty">
        <ShoppingCart size={55} />

        <h2>Your cart is empty</h2>

        <p>
          Add products before proceeding to checkout.
        </p>

        <button
          onClick={() => navigate("/customer/dashboard")}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="vc-page">

      {/* HEADER */}
      <header className="vc-header">

        <div
          className="vc-logo"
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

        <div className="vc-secure">
          <ShieldCheck size={19} />
          Secure Checkout
        </div>

      </header>

      <main className="vc-container">

        <button
          className="vc-back"
          onClick={() => navigate("/customer/cart")}
        >
          <ArrowLeft size={17} />
          Back to Cart
        </button>

        {/* TITLE */}
        <div className="vc-title">
          <span>VILORA SHOPPING</span>

          <h1>Proceed to Checkout</h1>

          <p>
            Confirm your delivery details and review your order.
          </p>
        </div>

        {/* CHECKOUT STEPS */}
        <div className="vc-steps">

          <div className="vc-step done">
            <CheckCircle size={19} />
            <span>Shopping Cart</span>
          </div>

          <div className="vc-step active">
            <MapPin size={19} />
            <span>Checkout</span>
          </div>

          <div className="vc-step">
            <CreditCard size={19} />
            <span>Online Payment</span>
          </div>

          <div className="vc-step">
            <Package size={19} />
            <span>Confirmation</span>
          </div>

        </div>

        <div className="vc-layout">

          {/* CUSTOMER DETAILS */}
          <section className="vc-left">

            <div className="vc-card">

              <div className="vc-card-heading">

                <div className="vc-heading-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Customer Details</h2>
                  <p>Enter your contact information</p>
                </div>

              </div>

              <div className="vc-form-grid">

                <div className="vc-field">
                  <label>Full Name *</label>

                  <input
                    value={fullName}
                    onChange={(e) =>
                      setFullName(e.target.value)
                    }
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="vc-field">
                  <label>Phone Number *</label>

                  <input
                    type="tel"
                    maxLength="10"
                    value={phone}
                    onChange={(e) =>
                      setPhone(
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    placeholder="10-digit mobile number"
                  />
                </div>

                <div className="vc-field vc-full">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    placeholder="Enter email address"
                  />
                </div>

              </div>

            </div>

            {/* DELIVERY ADDRESS */}
            <div className="vc-card">

              <div className="vc-card-heading">

                <div className="vc-heading-icon">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2>Delivery Address</h2>

                  <p>
                    Where should we deliver your products?
                  </p>
                </div>

              </div>

              <div className="vc-field">
                <label>Complete Delivery Address *</label>

                <textarea
                  rows="4"
                  value={address}
                  onChange={(e) =>
                    setAddress(e.target.value)
                  }
                  placeholder="House number, street, village, city, pincode..."
                />
              </div>

              <div className="vc-field">
                <label>
                  Delivery Instructions (Optional)
                </label>

                <textarea
                  rows="2"
                  value={instructions}
                  onChange={(e) =>
                    setInstructions(e.target.value)
                  }
                  placeholder="Landmark or special delivery instructions"
                />
              </div>

            </div>

            {/* ONLINE PAYMENT ONLY */}
            <div className="vc-card">

              <div className="vc-card-heading">

                <div className="vc-heading-icon">
                  <CreditCard size={21} />
                </div>

                <div>
                  <h2>Payment Method</h2>

                  <p>
                    Online payment is the only available payment method.
                  </p>
                </div>

              </div>

              <div className="vc-payment-option selected">

                <div className="vc-payment-icon">
                  <CreditCard size={25} />
                </div>

                <div>
                  <strong>UPI / Online Payment</strong>

                  <span>
                    Google Pay, PhonePe, Paytm and other UPI apps.
                  </span>

                  <small>
                    <CheckCircle size={14} />
                    Automatically selected
                  </small>
                </div>

                <CheckCircle size={22} />

              </div>

            </div>

          </section>

          {/* ORDER SUMMARY */}
          <aside className="vc-right">

            <div className="vc-card vc-order-summary">

              <h2>Order Summary</h2>

              <p>
                {cart.length} different products
              </p>

              <div className="vc-order-items">

                {cart.map((item) => {

                  const originalUnitPrice = Number(
                    item.price || 0
                  );

                  const lineTotal = Number(
                    (
                      originalUnitPrice *
                      Number(item.quantity || 0)
                    ).toFixed(2)
                  );

                  return (
                    <div
                      className="vc-order-item"
                      key={item.id || item.productId}
                    >

                      <div className="vc-order-image">

                        {item.imageUrl ? (
                          <img
                            src={getImage(item.imageUrl)}
                            alt={item.productName}
                          />
                        ) : (
                          <ShoppingCart size={23} />
                        )}

                      </div>

                      <div className="vc-order-info">

                        <strong>
                          {item.productName}
                        </strong>

                        <span>
                          {item.quantity} × ₹
                          {originalUnitPrice.toFixed(2)}
                        </span>

                        <small>
                          {item.shopName || "Local Shop"}
                        </small>

                      </div>

                      <strong className="vc-item-total">
                        ₹{lineTotal.toFixed(2)}
                      </strong>

                    </div>
                  );
                })}

              </div>

              {/* PRICE DETAILS */}
              <div className="vc-price-details">

                <div>
                  <span>Original Subtotal</span>

                  <strong>
                    ₹{subtotal.toFixed(2)}
                  </strong>
                </div>

                <div>
                  <span>
                    Additional Charge (10%)
                  </span>

                  <strong>
                    ₹{additionalCharge.toFixed(2)}
                  </strong>
                </div>

                <div>
                  <span>Delivery Charge</span>

                  <strong className="vc-free">
                    FREE
                  </strong>
                </div>

              </div>

              {/* FINAL TOTAL */}
              <div className="vc-grand-total">

                <span>Total Amount</span>

                <strong>
                  ₹{total.toFixed(2)}
                </strong>

              </div>

              <div className="vc-online-label">
                <ShieldCheck size={18} />
                ONLINE PAYMENT ONLY
              </div>

              <button
                className="vc-place-order"
                disabled={loading || total < 1}
                onClick={placeOrder}
              >

                {loading
                  ? "Creating Order..."
                  : "Continue to Online Payment"}

                <CreditCard size={19} />

              </button>

              <div className="vc-secure-note">
                <ShieldCheck size={18} />

                Your checkout details are saved securely
                for the payment process.
              </div>

              <div className="vc-delivery-note">

                <Truck size={20} />

                <span>
                  Delivery availability and charges will be
                  confirmed by your delivery service.
                </span>

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default Checkout;
