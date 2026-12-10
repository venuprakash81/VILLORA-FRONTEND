
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  acceptOrder,
  rejectOrder,
  getOwnerEmail,
  ownerOrders
} from "../services/api";

import {
  RefreshCw,
  ShoppingBag,
  Search,
  CheckCircle,
  XCircle,
  Truck,
  Clock,
  Package,
  Eye
} from "lucide-react";

import "./OwnerOrders.css";

export default function OwnerOrders() {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const email = getOwnerEmail();

  const load = useCallback(async () => {
    if (!email) {
      setError("Owner email not found. Please log in again.");
      return;
    }

    try {
      setBusy(true);
      setError("");

      const response = await ownerOrders(email);

      setItems(
        Array.isArray(response.data)
          ? response.data
          : response.data?.orders || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load owner orders."
      );
    } finally {
      setBusy(false);
    }
  }, [email]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, action) => {
    try {
      setActionLoading(id);
      setError("");
      setSuccess("");

      if (action === "accept") {
        await acceptOrder(id, email);
        setSuccess("Order accepted successfully.");
      } else {
        await rejectOrder(id, email);
        setSuccess("Order rejected successfully.");
      }

      await load();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Could not ${action} order.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const money = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const filteredItems = items.filter((order) => {
    const status = String(order.status || "").toUpperCase();

    const matchesFilter =
      filter === "ALL" || status === filter;

    const query = search.toLowerCase();

    const matchesSearch = [
      order.orderCode,
      order.productName,
      order.customerName,
      order.customerEmail,
      order.deliveryAddress
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    return matchesFilter && matchesSearch;
  });

  const count = (status) =>
    items.filter(
      (o) => String(o.status || "").toUpperCase() === status
    ).length;

  return (
    <section className="vilora-orders-page">

      {/* HEADER */}
      <div className="vilora-orders-header">

        <div>
          <span className="vilora-orders-eyebrow">
            VILORA / SHOP MANAGEMENT
          </span>

          <h1>Incoming Orders</h1>

          <p>
            Manage customer orders, review purchases and
            update order decisions.
          </p>
        </div>

        <button
          className="vilora-refresh-btn"
          onClick={load}
          disabled={busy}
        >
          <RefreshCw
            size={17}
            className={busy ? "vilora-refresh-spin" : ""}
          />
          Refresh Orders
        </button>

      </div>

      {/* STATISTICS */}
      <div className="vilora-order-stats">

        <div className="vilora-order-stat">
          <div className="vilora-stat-icon total">
            <ShoppingBag size={22} />
          </div>
          <div>
            <span>Total Orders</span>
            <h2>{items.length}</h2>
          </div>
        </div>

        <div className="vilora-order-stat">
          <div className="vilora-stat-icon pending">
            <Clock size={22} />
          </div>
          <div>
            <span>Pending Orders</span>
            <h2>{count("PLACED")}</h2>
          </div>
        </div>

        <div className="vilora-order-stat">
          <div className="vilora-stat-icon accepted">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Accepted Orders</span>
            <h2>{count("ACCEPTED")}</h2>
          </div>
        </div>

        <div className="vilora-order-stat">
          <div className="vilora-stat-icon rejected">
            <XCircle size={22} />
          </div>
          <div>
            <span>Rejected Orders</span>
            <h2>{count("REJECTED")}</h2>
          </div>
        </div>

      </div>

      {/* ALERTS */}
      {error && (
        <div className="vilora-orders-alert error">
          <XCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="vilora-orders-alert success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* TABLE CONTAINER */}
      <div className="vilora-orders-container">

        <div className="vilora-orders-toolbar">

          <div>
            <h2>All Customer Orders</h2>
            <p>
              Showing {filteredItems.length} of {items.length} orders
            </p>
          </div>

          <div className="vilora-orders-controls">

            <div className="vilora-orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="vilora-orders-filter"
            >
              <option value="ALL">All Orders</option>
              <option value="PLACED">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="REJECTED">Rejected</option>
              <option value="DELIVERED">Delivered</option>
            </select>

          </div>

        </div>

        {/* TABLE */}
        <div className="vilora-orders-table-wrapper">

          <table className="vilora-orders-table">

            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>PRODUCT</th>
                <th>CUSTOMER DETAILS</th>
                <th>QUANTITY</th>
                <th>TOTAL AMOUNT</th>
                <th>DELIVERY ADDRESS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {busy ? (
                <tr>
                  <td colSpan="8" className="vilora-table-message">
                    <RefreshCw className="vilora-refresh-spin" size={23} />
                    <span>Loading customer orders...</span>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="vilora-table-message">
                    <Package size={30} />
                    <strong>No orders found</strong>
                    <span>
                      No customer orders match your search.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredItems.map((o) => {
                  const status = String(
                    o.status || "UNKNOWN"
                  ).toUpperCase();

                  const processing =
                    actionLoading === o.id;

                  return (
                    <tr key={o.id}>

                      <td>
                        <span className="vilora-order-id">
                          #{o.orderCode || o.id}
                        </span>
                      </td>

                      <td>
                        <div className="vilora-product-cell">
                          <div className="vilora-product-icon">
                            <Package size={19} />
                          </div>

                          <strong>
                            {o.productName || "Product"}
                          </strong>
                        </div>
                      </td>

                      <td>
                        <div className="vilora-customer-cell">
                          <strong>
                            {o.customerName || "Customer"}
                          </strong>
                          <span>
                            {o.customerEmail || "No email"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="vilora-quantity">
                          {o.quantity || 0}
                        </span>
                      </td>

                      <td>
                        <strong className="vilora-order-amount">
                          ₹{money(o.totalAmount)}
                        </strong>
                      </td>

                      <td>
                        <span className="vilora-delivery-address">
                          {o.deliveryAddress || "Not provided"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`vilora-order-status status-${status.toLowerCase()}`}
                        >
                          <i />
                          {status}
                        </span>
                      </td>

                      <td>
                        {status === "PLACED" ? (
                          <div className="vilora-order-actions">

                            <button
                              className="vilora-accept-btn"
                              onClick={() =>
                                decide(o.id, "accept")
                              }
                              disabled={processing}
                              title="Accept order"
                            >
                              <CheckCircle size={15} />
                              Accept
                            </button>

                            <button
                              className="vilora-reject-btn"
                              onClick={() =>
                                decide(o.id, "reject")
                              }
                              disabled={processing}
                              title="Reject order"
                            >
                              <XCircle size={15} />
                              Reject
                            </button>

                          </div>
                        ) : status === "ACCEPTED" ? (
                          <Link
                            className="vilora-delivery-btn"
                            to="/owner/deliveries"
                          >
                            <Truck size={15} />
                            Delivery
                          </Link>
                        ) : (
                          <span className="vilora-no-action">
                            <Eye size={15} />
                            {status}
                          </span>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

        {/* FOOTER */}
        <div className="vilora-orders-footer">
          <span>
            Displaying {filteredItems.length} orders
          </span>

          <span>
            VILORA Owner Management System
          </span>
        </div>

      </div>

    </section>
  );
}
