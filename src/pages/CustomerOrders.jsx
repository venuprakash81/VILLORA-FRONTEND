
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, PackageCheck, CheckCircle } from "lucide-react";

import {
  customerOrders
} from "../services/api";

import {
  getCustomerPayments,
  getCustomerEmail,
  confirmReceived,
  errorMessage
} from "../services/paymentApi";

import PaymentCard from "../components/PaymentCard";
import "./CustomerOrders.css";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");

  const email = getCustomerEmail();

  const load = useCallback(async () => {
    if (!email) {
      setMessage("Customer email not found. Please log in again.");
      return;
    }

    try {
      setLoading(true);

      const [orderResponse, paymentResponse] =
        await Promise.all([
          customerOrders(email),
          getCustomerPayments(email)
        ]);

      setOrders(
        Array.isArray(orderResponse.data)
          ? orderResponse.data
          : []
      );

      setPayments(
        Array.isArray(paymentResponse.data)
          ? paymentResponse.data
          : []
      );

      setMessage("");
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    load();

    const timer = window.setInterval(load, 10000);

    return () => window.clearInterval(timer);
  }, [load]);

  const handleOrderReceived = async (paymentId) => {
    const confirmed = window.confirm(
      "Have you received and checked this order?"
    );

    if (!confirmed) return;

    try {
      setBusyId(paymentId);
      setMessage("");

      await confirmReceived(paymentId, email);

      setMessage(
        "Order received confirmation sent successfully to Admin."
      );

      await load();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const customerReceived = (payment) =>
    [
      "CUSTOMER_RECEIVED",
      "OWNER_PAID",
      "OWNER_MONEY_RECEIVED"
    ].includes(payment.status);

  return (
    <main className="customer-orders-page">

      <header className="page-heading">
        <div>
          <p className="eyebrow">YOUR VILORA ACCOUNT</p>
          <h1>My Orders</h1>
          <p>
            Track deliveries and confirm the products
            you have received.
          </p>
        </div>

        <button
          className="btn secondary"
          onClick={load}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {message && (
        <div className="alert">{message}</div>
      )}

      <section>
        <h2>
          <PackageCheck size={21} />
          My Orders
        </h2>

        {loading && <p>Loading orders...</p>}

        {!loading && orders.length === 0 && (
          <div className="empty">
            You have no orders yet.
          </div>
        )}

        <div className="customer-order-list">
          {orders.map((order) => (
            <article
              className="customer-order"
              key={order.id}
            >
              <div>
                <span className="status">
                  {order.status}
                </span>

                <h3>{order.productName}</h3>

                <p>
                  Order #{order.orderCode || order.id}
                </p>

                <p>
                  Quantity: {order.quantity}
                </p>

                <p className="order-total">
                  ₹{order.totalAmount}
                </p>
              </div>

              <div className="customer-order-right">
                {[
                  "ACCEPTED",
                  "DELIVERING",
                  "DELIVERED"
                ].includes(order.status) && (
                  <Link
                    className="btn primary"
                    to={`/customer/tracking/${order.id}`}
                  >
                    Track Order
                  </Link>
                )}

                <small>
                  Shop: {order.ownerName}
                </small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="customer-payment-section">
        <h2>
          <CheckCircle size={21} />
          Delivery Confirmation & Payments
        </h2>

        <p>
          Confirm receipt after the owner delivers your order.
        </p>

        {payments.length === 0 && (
          <div className="empty">
            No payment records found.
          </div>
        )}

        {payments.map((payment) => (
          <div key={payment.id}>
            <PaymentCard
              payment={payment}
              role="customer"
              onReceived={handleOrderReceived}
              actionDisabled={busyId === payment.id}
            />

            {busyId === payment.id && (
              <p>Sending confirmation...</p>
            )}

            {customerReceived(payment) && (
              <p className="customer-received-message">
                <CheckCircle size={17} />
                Receipt confirmed. Admin can now process
                the owner payout.
              </p>
            )}
          </div>
        ))}
      </section>

    </main>
  );
}
