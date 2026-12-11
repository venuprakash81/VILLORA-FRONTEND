
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  CreditCard,
  ArrowLeft,
  Lock,
  ShoppingBag,
  LoaderCircle,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import "./Payment.css";

const API = "https://villora-backend.onrender.com/api";

function Payment() {
  const navigate = useNavigate();

  const [checkout, setCheckout] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedCheckout = localStorage.getItem("viloraCheckout");

    if (!savedCheckout) {
      navigate("/customer/cart");
      return;
    }

    try {
      const data = JSON.parse(savedCheckout);
      setCheckout(data);
    } catch {
      setError("Checkout information is invalid. Please try again.");
    }
  }, [navigate]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const startPayment = async () => {
    if (!checkout) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const scriptLoaded = await loadRazorpay();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay. Check your internet connection.");
      }

      // Ask the backend to create a Razorpay order.
      const orderResponse = await axios.post(
        `${API}/payments/create-order`,
        {
          amount: Number(checkout.totalAmount),
          currency: "INR",
          customerId: checkout.customerId,
          customerName: checkout.customerName,
          email: checkout.email,
          phone: checkout.phone
        }
      );

      const order = orderResponse.data;

      if (!order.orderId || !order.keyId || !order.amount) {
        throw new Error("Invalid payment order response from server.");
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "VILORA",
        description: "Online Order Payment",
        order_id: order.orderId,

        prefill: {
          name: checkout.customerName,
          email: checkout.email,
          contact: checkout.phone
        },

        notes: {
          platform: "VILORA"
        },

        theme: {
          color: "#124e4a"
        },

        handler: async function (response) {
          try {
            setMessage("Verifying your payment...");

            // The backend must verify the Razorpay signature
            // and create the paid order only after verification.
            const verifyResponse = await axios.post(
              `${API}/payments/verify`,
              {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                checkoutData: checkout
              }
            );

            if (
              verifyResponse.data?.verified === true ||
              verifyResponse.data?.status === "SUCCESS"
            ) {
              localStorage.removeItem("viloraCart");
              localStorage.removeItem("viloraCheckout");

              navigate("/customer/order-success", {
                state: {
                  paymentId: response.razorpay_payment_id,
                  orderId: verifyResponse.data.orderId || response.razorpay_order_id,
                  amount: checkout.totalAmount
                }
              });
            } else {
              setError(
                "Payment verification was not successful. Please contact support."
              );
              setMessage("");
            }
          } catch (verificationError) {
            console.error("Payment verification error:", verificationError);
            setError(
              "Payment was submitted, but verification failed. Please contact support before trying again."
            );
            setMessage("");
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setMessage("");
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setLoading(false);
        setMessage("");
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (paymentError) {
      console.error("Payment error:", paymentError);

      setError(
        paymentError.response?.data?.message ||
        paymentError.message ||
        "Unable to start payment. Please try again."
      );

      setLoading(false);
      setMessage("");
    }
  };

  if (!checkout) {
    return (
      <div className="vilora-payment-loading">
        <LoaderCircle className="spin" size={30} />
        <p>Loading payment details...</p>
      </div>
    );
  }

  const total = Number(checkout.totalAmount || 0);

  return (
    <div className="vilora-payment-page">
      <header className="payment-header">
        <button
          className="payment-back"
          onClick={() => navigate("/customer/checkout")}
        >
          <ArrowLeft size={19} />
          Back to checkout
        </button>

        <div className="payment-brand">
          <span className="payment-brand-icon">V</span>
          <span>VILORA</span>
        </div>

        <div className="payment-secure">
          <Lock size={15} />
          Secure Payment
        </div>
      </header>

      <main className="payment-container">
        <div className="payment-heading">
          <span className="payment-heading-icon">
            <CreditCard size={24} />
          </span>
          <div>
            <h1>Complete your payment</h1>
            <p>Pay securely using Razorpay</p>
          </div>
        </div>

        <div className="payment-layout">
          <section className="payment-main-card">
            <div className="payment-method-title">
              <h2>Online Payment</h2>
              <span className="payment-only-label">ONLINE ONLY</span>
            </div>

            <div className="razorpay-method-card">
              <div className="razorpay-logo">R</div>
              <div className="razorpay-method-content">
                <h3>Pay using Razorpay</h3>
                <p>UPI, cards, net banking and more</p>
              </div>
              <CheckCircle size={21} className="payment-selected-icon" />
            </div>

            <div className="payment-supported">
              <p>Available payment methods</p>
              <div className="payment-method-chips">
                <span>UPI</span>
                <span>Google Pay</span>
                <span>PhonePe</span>
                <span>Paytm</span>
                <span>Cards</span>
                <span>Net Banking</span>
              </div>
              <small>
                The payment methods displayed at checkout depend on Razorpay
                availability and your account configuration.
              </small>
            </div>

            {error && (
              <div className="payment-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="payment-message">
                <LoaderCircle size={18} className="spin" />
                <span>{message}</span>
              </div>
            )}

            <button
              className="pay-now-button"
              onClick={startPayment}
              disabled={loading || total <= 0}
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock size={18} />
                  Pay ₹{total.toFixed(2)}
                </>
              )}
            </button>

            <div className="payment-security-note">
              <ShieldCheck size={19} />
              <span>
                Secure payment processing. Your card and UPI details are
                handled by Razorpay.
              </span>
            </div>
          </section>

          <aside className="payment-summary-card">
            <h2>Order Summary</h2>

            <div className="payment-customer-info">
              <p>Delivering to</p>
              <strong>{checkout.customerName}</strong>
              <span>{checkout.phone}</span>
              <span>{checkout.deliveryAddress}</span>
            </div>

            <div className="payment-summary-divider" />

            <div className="payment-summary-row">
              <span>Items</span>
              <strong>{checkout.items?.length || 0}</strong>
            </div>

            <div className="payment-summary-row">
              <span>Subtotal</span>
              <strong>₹{Number(checkout.subtotal || 0).toFixed(2)}</strong>
            </div>

            <div className="payment-summary-row">
              <span>Delivery</span>
              <strong>
                ₹{Number(checkout.deliveryCharge || 0).toFixed(2)}
              </strong>
            </div>

            <div className="payment-summary-divider" />

            <div className="payment-total-row">
              <span>Total Payable</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            <div className="payment-order-count">
              <ShoppingBag size={17} />
              {checkout.items?.reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
              ) || 0}{" "}
              items in your order
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Payment;

