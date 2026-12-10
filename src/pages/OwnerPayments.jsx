
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  RefreshCw,
  Store,
  Search,
  CheckCircle,
  Clock,
  Wallet,
  Truck,
  AlertCircle
} from "lucide-react";

import {
  getOwnerEmail,
  getOwnerPayments,
  markDelivered,
  confirmOwnerMoneyReceived,
  errorMessage
} from "../services/paymentApi";

import "./OwnerPayments.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const getStatus = (value) =>
  String(value || "PENDING").toUpperCase().replaceAll(" ", "_");

export default function OwnerPayments() {
  const [ownerEmail, setOwnerEmail] = useState(getOwnerEmail() || "");
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const email = ownerEmail.trim().toLowerCase();

    if (!email) {
      setMessage("Registered owner email was not found. Please log in again.");
      setMessageType("error");
      setRows([]);
      return;
    }

    try {
      setLoading(true);

      const response = await getOwnerPayments(email);

      setRows(
        Array.isArray(response.data)
          ? response.data
          : response.data?.payments || []
      );

      setMessage("");
    } catch (error) {
      setMessage(errorMessage(error));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, [ownerEmail]);

  useEffect(() => {
    if (ownerEmail) {
      load();
    }
  }, [ownerEmail, load]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (ownerEmail.trim()) {
        load();
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [ownerEmail, load]);

  const delivered = async (id) => {
    try {
      setBusyId(id);
      setMessage("");

      await markDelivered(
        id,
        ownerEmail.trim().toLowerCase()
      );

      setMessage(
        "Order marked as delivered. Customer can now confirm receipt."
      );
      setMessageType("success");

      await load();
    } catch (error) {
      setMessage(errorMessage(error));
      setMessageType("error");
    } finally {
      setBusyId(null);
    }
  };

  const moneyReceived = async (id) => {
    if (!window.confirm(
      "Have you checked your bank/UPI account and received this owner payout?"
    )) return;

    try {
      setBusyId(id);
      setMessage("");

      await confirmOwnerMoneyReceived(
        id,
        ownerEmail.trim().toLowerCase()
      );

      setMessage("Money receipt confirmed successfully.");
      setMessageType("success");

      await load();
    } catch (error) {
      setMessage(errorMessage(error));
      setMessageType("error");
    } finally {
      setBusyId(null);
    }
  };

  const filteredRows = useMemo(() => {
    return rows.filter((payment) => {
      const status = getStatus(payment.status);
      const payoutStatus = getStatus(
        payment.ownerPaymentStatus || payment.payoutStatus
      );

      const text = [
        payment.id,
        payment.orderId,
        payment.customerName,
        payment.customerEmail,
        payment.transactionId,
        payment.paymentMethod,
        status,
        payoutStatus
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());

      const matchesFilter =
        filter === "ALL" ||
        (filter === "PENDING" && ![
          "RECEIVED",
          "PAID",
          "COMPLETED",
          "CONFIRMED"
        ].includes(payoutStatus)) ||
        (filter === "RECEIVED" && [
          "RECEIVED",
          "CONFIRMED"
        ].includes(payoutStatus)) ||
        (filter === "PAID" && [
          "PAID",
          "COMPLETED"
        ].includes(payoutStatus));

      return matchesSearch && matchesFilter;
    });
  }, [rows, search, filter]);

  const totalAmount = rows.reduce(
    (sum, payment) =>
      sum + Number(
        payment.ownerAmount ??
        payment.ownerShare ??
        payment.ownerPayment ??
        0
      ),
    0
  );

  const receivedCount = rows.filter((payment) =>
    ["RECEIVED", "CONFIRMED", "PAID", "COMPLETED"].includes(
      getStatus(payment.ownerPaymentStatus || payment.payoutStatus)
    )
  ).length;

  const pendingCount = rows.length - receivedCount;

  const statusBadge = (status) => {
    const value = getStatus(status);

    let className = "pending";

    if (["DELIVERED", "COMPLETED"].includes(value)) {
      className = "completed";
    } else if (["RECEIVED", "CONFIRMED", "PAID"].includes(value)) {
      className = "paid";
    } else if (["FAILED", "REJECTED", "CANCELLED"].includes(value)) {
      className = "failed";
    } else if (["SHIPPED", "OUT_FOR_DELIVERY"].includes(value)) {
      className = "progress";
    }

    return (
      <span className={`owner-pay-status ${className}`}>
        {value.replaceAll("_", " ")}
      </span>
    );
  };

  return (
    <section className="owner-payments-page">

      {/* HEADER */}
      <div className="pay-page-heading">
        <div>
          <span className="pay-eyebrow">
            SHOP OWNER ACCOUNT
          </span>

          <h1>My Earnings & Payouts</h1>

          <p>
            Track customer payments, your share and payout transactions.
          </p>
        </div>

        <button
          className="pay-refresh-btn"
          onClick={load}
          disabled={loading || busyId !== null}
        >
          <RefreshCw size={17} className={loading ? "pay-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className={`pay-alert ${messageType}`}>
          {messageType === "error"
            ? <AlertCircle size={18} />
            : <CheckCircle size={18} />}
          {message}
        </div>
      )}

      {/* SUMMARY */}
      <div className="pay-summary">

        <div className="pay-summary-card">
          <div className="pay-summary-icon purple">
            <Wallet size={22} />
          </div>
          <div>
            <span>Total Owner Earnings</span>
            <h2>{money(totalAmount)}</h2>
          </div>
        </div>

        <div className="pay-summary-card">
          <div className="pay-summary-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Received Payouts</span>
            <h2>{receivedCount}</h2>
          </div>
        </div>

        <div className="pay-summary-card">
          <div className="pay-summary-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pending Payouts</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

      </div>

      {/* EMAIL FILTER */}
      <div className="owner-filter pay-panel">

        <label>
          Registered Owner Email

          <input
            type="email"
            value={ownerEmail}
            onChange={(event) => setOwnerEmail(event.target.value)}
            placeholder="owner@example.com"
          />
        </label>

        <button
          className="pay-load-btn"
          onClick={load}
          disabled={loading || busyId !== null}
        >
          <Store size={16} />
          Load Payment History
        </button>

      </div>

      {/* INSTRUCTION */}
      <div className="owner-note">
        After customer receipt confirmation, Admin transfers your  share.
        Check your bank/UPI account before clicking Money Received.
      </div>

      {/* TABLE TOOLBAR */}
      <div className="pay-table-toolbar">

        <div>
          <h2>Payment Transactions</h2>
          <p>All your customer orders and payout records</p>
        </div>

        <div className="pay-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

      </div>

      {/* FILTERS */}
      <div className="pay-filter-tabs">
        {[
          ["ALL", "All Payments"],
          ["PENDING", "Pending"],
          ["RECEIVED", "Confirmed"],
          ["PAID", "Paid"]
        ].map(([value, label]) => (
          <button
            key={value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* PAYMENT TABLE */}
      <div className="pay-table-container">

        <table className="owner-payments-table">

          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>PAYMENT METHOD</th>
              <th>TRANSACTION ID</th>
              <th>ORDER AMOUNT</th>
              <th>YOUR 90% SHARE</th>
              <th>ORDER STATUS</th>
              <th>PAYOUT STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>

            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan="9" className="pay-table-empty">
                  Loading payment records...
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan="9" className="pay-table-empty">
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              filteredRows.map((payment) => {
                const id = payment.id;
                const orderStatus = getStatus(payment.status);

                const payoutStatus = getStatus(
                  payment.ownerPaymentStatus || payment.payoutStatus
                );

                const isDelivered = [
                  "DELIVERED",
                  "COMPLETED"
                ].includes(orderStatus);

                const isReceived = [
                  "RECEIVED",
                  "CONFIRMED",
                  "PAID",
                  "COMPLETED"
                ].includes(payoutStatus);

                const isPaid = [
                  "PAID",
                  "COMPLETED"
                ].includes(payoutStatus);

                return (
                  <tr key={id}>

                    <td>
                      <span className="pay-order-id">
                        #{payment.orderId || id}
                      </span>
                    </td>

                    <td>
                      <div className="pay-customer">
                        <strong>
                          {payment.customerName || "Customer"}
                        </strong>
                        <span>
                          {payment.customerEmail || "-"}
                        </span>
                      </div>
                    </td>

                    <td>
                      {payment.paymentMethod || payment.paymentType || "UPI"}
                    </td>

                    <td>
                      <span className="pay-transaction-id">
                        {payment.transactionId || "-"}
                      </span>
                    </td>

                    <td className="pay-amount">
                      {money(
                        payment.totalAmount ??
                        payment.orderAmount ??
                        payment.amount
                      )}
                    </td>

                    <td className="pay-owner-amount">
                      {money(
                        payment.ownerAmount ??
                        payment.ownerShare ??
                        payment.ownerPayment
                      )}
                    </td>

                    <td>
                      {statusBadge(payment.status)}
                    </td>

                    <td>
                      {statusBadge(payoutStatus)}
                    </td>

                    <td>
                      <div className="pay-action-group">

                        {!isDelivered && (
                          <button
                            className="pay-action delivered"
                            disabled={busyId !== null || isPaid}
                            onClick={() => delivered(id)}
                          >
                            <Truck size={14} />
                            Mark Delivered
                          </button>
                        )}

                        {isDelivered && !isReceived && (
                          <span className="pay-action-hint">
                            Awaiting customer confirmation
                          </span>
                        )}

                        {isReceived && !isPaid && (
                          <button
                            className="pay-action received"
                            disabled={busyId !== null}
                            onClick={() => moneyReceived(id)}
                          >
                            <CheckCircle size={14} />
                            Money Received
                          </button>
                        )}

                        {isPaid && (
                          <span className="pay-action-complete">
                            <CheckCircle size={15} />
                            Completed
                          </span>
                        )}

                        {busyId === id && (
                          <span className="pay-processing">
                            Processing...
                          </span>
                        )}

                      </div>
                    </td>

                  </tr>
                );
              })
            )}

          </tbody>

        </table>

      </div>

      <div className="pay-table-footer">
        Showing {filteredRows.length} of {rows.length} payment records
      </div>

    </section>
  );
}
