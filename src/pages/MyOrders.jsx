
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  ArrowLeft,
  Eye,
  RefreshCw,
  MapPin,
  CreditCard,
  CalendarDays,
  X
} from "lucide-react";

import "./MyOrders.css";

const API = "https://villora-backend.onrender.com/api/orders";
const SERVER = "https://villora-backend.onrender.com";

const ADDITIONAL_CHARGE_PERCENT = 10;

// APPLY 10% TO EACH PRODUCT UNIT PRICE
const getFinalUnitPrice = (price) => {
  const basePrice = Number(price || 0);

  return Number(
    (
      basePrice *
      (1 + ADDITIONAL_CHARGE_PERCENT / 100)
    ).toFixed(2)
  );
};

// FINAL PRODUCT TOTAL = INCREASED UNIT PRICE * QUANTITY
const getFinalProductTotal = (item) => {
  const finalUnitPrice = getFinalUnitPrice(item.price);
  const quantity = Number(item.quantity || 1);

  return Number(
    (finalUnitPrice * quantity).toFixed(2)
  );
};

// FINAL ORDER TOTAL
const getFinalOrderTotal = (order) => {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return Number(
      order.items.reduce(
        (sum, item) => sum + getFinalProductTotal(item),
        0
      ).toFixed(2)
    );
  }

  // Fallback when order items are unavailable.
  // Assumes backend totalAmount is the original amount.
  return Number(
    (
      Number(order.totalAmount || 0) *
      (1 + ADDITIONAL_CHARGE_PERCENT / 100)
    ).toFixed(2)
  );
};

const normalizeStatus = (status) =>
  String(status || "NEW").trim().toUpperCase();

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const imageUrl = (url) => {
  if (!url) return "";

  if (
    url.startsWith("http://") ||
    url.startsWith("https://")
  ) {
    return url;
  }

  return `${SERVER}${url.startsWith("/") ? "" : "/"}${url}`;
};

function MyOrders() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [receivingId, setReceivingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // LOAD CUSTOMER SESSION
  useEffect(() => {
    try {
      const savedCustomer = localStorage.getItem("customer");

      setCustomer(
        savedCustomer ? JSON.parse(savedCustomer) : null
      );
    } catch (e) {
      console.error("Customer session error:", e);
      setCustomer(null);
    }
  }, []);

  const customerId = customer?.id || customer?.customerId;

  // FETCH CUSTOMER ORDERS
  const fetchOrders = useCallback(async (showRefresh = false) => {
    if (!customerId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      if (showRefresh) {
        setRefreshing(true);
      }

      setError("");

      const response = await axios.get(
        `${API}/customer/${customerId}`
      );

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setOrders(data);

      setSelectedOrder((previous) => {
        if (!previous) return null;

        return (
          data.find(
            (order) =>
              String(order.id) === String(previous.id)
          ) || null
        );
      });

    } catch (e) {
      console.error("Customer orders error:", e);

      setError(
        e.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customerId]);

  // INITIAL FETCH
  useEffect(() => {
    if (customerId) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [customerId, fetchOrders]);

  // AUTO REFRESH EVERY 10 SECONDS
  useEffect(() => {
    if (!customerId) return undefined;

    const interval = setInterval(() => {
      fetchOrders(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [customerId, fetchOrders]);

  // REFRESH WHEN USER RETURNS TO PAGE
  useEffect(() => {
    const refreshOnFocus = () => fetchOrders(false);

    window.addEventListener("focus", refreshOnFocus);

    return () => {
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [fetchOrders]);

  // STATUS CSS
  const getStatusClass = (status) => {
    const value = normalizeStatus(status);

    const classes = {
      NEW: "mo-new",
      ACCEPTED: "mo-accepted",
      PREPARING: "mo-preparing",
      READY: "mo-ready",
      OUT_FOR_DELIVERY: "mo-delivery",
      OWNER_DELIVERED: "mo-delivered",
      DELIVERED: "mo-delivered",
      CUSTOMER_RECEIVED: "mo-received",
      CANCELLED: "mo-cancelled"
    };

    return classes[value] || "mo-new";
  };

  const getStatusLabel = (status) =>
    normalizeStatus(status).replaceAll("_", " ");

  const getPaymentStatus = (order) =>
    order.paymentStatus ||
    order.payment_status ||
    "PENDING";

  const getItemCount = (order) =>
    (order.items || []).reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

  // SEARCH AND STATUS FILTER
  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const status = normalizeStatus(order.status);

      const matchesStatus =
        statusFilter === "ALL" ||
        status === statusFilter;

      const matchesSearch =
        !term ||
        String(order.id || "")
          .toLowerCase()
          .includes(term) ||
        String(order.orderCode || "")
          .toLowerCase()
          .includes(term) ||
        (order.items || []).some((item) =>
          String(item.productName || "")
            .toLowerCase()
            .includes(term)
        );

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  // ORDER STATISTICS
  const totalOrders = orders.length;

  const activeOrders = orders.filter((order) =>
    !["CUSTOMER_RECEIVED", "CANCELLED"].includes(
      normalizeStatus(order.status)
    )
  ).length;

  const deliveredOrders = orders.filter((order) =>
    [
      "OWNER_DELIVERED",
      "DELIVERED",
      "CUSTOMER_RECEIVED"
    ].includes(normalizeStatus(order.status))
  ).length;

  const cancelledOrders = orders.filter(
    (order) =>
      normalizeStatus(order.status) === "CANCELLED"
  ).length;

  // DELIVERY CONFIRMATION ELIGIBILITY
  const canConfirmReceived = (order) =>
    ["OWNER_DELIVERED", "DELIVERED"].includes(
      normalizeStatus(order.status)
    );

  // CONFIRM ORDER RECEIVED
  const confirmOrderReceived = async (order) => {
    if (!canConfirmReceived(order)) {
      alert(
        "You can confirm receipt after the owner marks the order delivered."
      );
      return;
    }

    if (
      !window.confirm(
        "Have you physically received this order?"
      )
    ) {
      return;
    }

    try {
      setReceivingId(order.id);

      const response = await axios.put(
        `${API}/${order.id}/customer/${customerId}/received`
      );

      alert(
        response.data?.message ||
        "Order received successfully!"
      );

      setSelectedOrder(null);

      await fetchOrders(false);

    } catch (e) {
      console.error("Confirm received error:", e);

      alert(
        e.response?.data?.message ||
        "Could not confirm order receipt. Please try again."
      );
    } finally {
      setReceivingId(null);
    }
  };

  // CANCEL ORDER
  const cancelOrder = async (order) => {
    if (normalizeStatus(order.status) !== "NEW") {
      alert("Only new orders can be cancelled.");
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to cancel this order?"
      )
    ) {
      return;
    }

    try {
      setCancellingId(order.id);

      await axios.put(
        `${API}/${order.id}/customer/${customerId}/cancel`
      );

      alert("Order cancelled successfully!");

      setSelectedOrder(null);

      await fetchOrders(false);

    } catch (e) {
      console.error("Cancel order error:", e);

      alert(
        e.response?.data?.message ||
        "Unable to cancel this order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="mo-page">
        <div className="mo-message">
          <RefreshCw className="mo-spin" size={30} />
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  // LOGIN CHECK
  if (!customerId) {
    return (
      <div className="mo-page">
        <div className="mo-message">
          <ShoppingBag size={48} />

          <h2>Please Login First</h2>

          <p>
            Login to your customer account to view your orders.
          </p>

          <button
            onClick={() => navigate("/customer/login")}
          >
            Customer Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mo-page">

      {/* HEADER */}
      <header className="mo-header">

        <div
          className="mo-logo"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ShoppingBag size={28} />

          <div>
            <h2>VILORA</h2>
            <span>
              Local Shops. One Digital Marketplace.
            </span>
          </div>
        </div>

        <button
          className="mo-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>

      </header>

      <main className="mo-container">

        {/* PAGE TITLE */}
        <section className="mo-title">

          <div>
            <span className="mo-eyebrow">
              YOUR PURCHASES
            </span>

            <h1>My Orders</h1>

            <p>
              Track your purchases and manage your deliveries.
            </p>
          </div>

          <div className="mo-title-icon">
            <Package size={34} />
          </div>

        </section>

        {/* ORDER STATISTICS */}
        <section className="mo-stats">

          <div className="mo-stat-card">
            <div className="mo-stat-icon blue">
              <ShoppingBag size={22} />
            </div>

            <div>
              <span>Total Orders</span>
              <strong>{totalOrders}</strong>
            </div>
          </div>

          <div className="mo-stat-card">
            <div className="mo-stat-icon orange">
              <Clock size={22} />
            </div>

            <div>
              <span>Active Orders</span>
              <strong>{activeOrders}</strong>
            </div>
          </div>

          <div className="mo-stat-card">
            <div className="mo-stat-icon green">
              <CheckCircle size={22} />
            </div>

            <div>
              <span>Delivered</span>
              <strong>{deliveredOrders}</strong>
            </div>
          </div>

          <div className="mo-stat-card">
            <div className="mo-stat-icon red">
              <XCircle size={22} />
            </div>

            <div>
              <span>Cancelled</span>
              <strong>{cancelledOrders}</strong>
            </div>
          </div>

        </section>

        {/* SEARCH AND FILTER */}
        <section className="mo-toolbar">

          <div className="mo-search">
            <Search size={19} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID or product..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Orders</option>
            <option value="NEW">New</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="PREPARING">Preparing</option>
            <option value="READY">Ready</option>
            <option value="OUT_FOR_DELIVERY">
              Out for Delivery
            </option>
            <option value="OWNER_DELIVERED">
              Owner Delivered
            </option>
            <option value="DELIVERED">Delivered</option>
            <option value="CUSTOMER_RECEIVED">
              Customer Received
            </option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button
            className="mo-refresh"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "mo-spin" : ""}
            />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

        </section>

        {/* ORDER HISTORY HEADING */}
        <section className="mo-section-heading">
          <div>
            <h2>Order History</h2>
            <p>{filteredOrders.length} orders found</p>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="mo-error">
            <p>{error}</p>

            <button onClick={() => fetchOrders(true)}>
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY ORDERS */}
        {!error && filteredOrders.length === 0 && (
          <div className="mo-message">
            <ShoppingBag size={48} />

            <h3>No Orders Found</h3>

            <p>
              You haven't placed any matching orders yet.
            </p>

            <button
              onClick={() => navigate("/customer/products")}
            >
              Start Shopping
            </button>
          </div>
        )}

        {/* ORDER LIST */}
        {!error && filteredOrders.length > 0 && (
          <section className="mo-order-list">

            {filteredOrders.map((order) => {
              const status = normalizeStatus(order.status);

              const received =
                status === "CUSTOMER_RECEIVED";

              const eligible =
                canConfirmReceived(order);

              const finalOrderAmount =
                getFinalOrderTotal(order);

              return (
                <article
                  className="mo-order-card"
                  key={order.id}
                >

                  {/* ORDER TOP */}
                  <div className="mo-order-top">

                    <div>
                      <span>ORDER ID</span>

                      <strong>
                        #{order.orderCode || order.id}
                      </strong>
                    </div>

                    <span
                      className={`mo-status ${getStatusClass(status)}`}
                    >
                      {getStatusLabel(status)}
                    </span>

                  </div>

                  {/* ORDER INFORMATION */}
                  <div className="mo-order-info">

                    <div>
                      <CalendarDays size={16} />
                      {formatDate(
                        order.orderDate || order.createdAt
                      )}
                    </div>

                    <div>
                      <ShoppingBag size={16} />
                      {getItemCount(order)} items
                    </div>

                    <div>
                      <CreditCard size={16} />
                      Payment: {getPaymentStatus(order)}
                    </div>

                  </div>

                  {/* PRODUCT PREVIEW */}
                  <div className="mo-product-preview">

                    {(order.items || [])
                      .slice(0, 3)
                      .map((item, index) => (
                        <div
                          className="mo-preview-item"
                          key={item.id || index}
                        >

                          {item.imageUrl ? (
                            <img
                              src={imageUrl(item.imageUrl)}
                              alt={item.productName || "Product"}
                            />
                          ) : (
                            <div className="mo-no-image">
                              <ShoppingBag size={21} />
                            </div>
                          )}

                          <div>
                            <strong>
                              {item.productName || "Product"}
                            </strong>

                            <span>
                              Quantity: {item.quantity || 1}
                            </span>

                            <span>
                              ₹{getFinalUnitPrice(item.price).toFixed(2)}
                              {" "}each
                            </span>
                          </div>

                        </div>
                      ))}

                    {(order.items || []).length > 3 && (
                      <span className="mo-more">
                        +{order.items.length - 3} more products
                      </span>
                    )}

                  </div>

                  {/* ORDER BOTTOM */}
                  <div className="mo-order-bottom">

                    <div className="mo-total">
                      <span>Total Amount</span>

                      <strong>
                        ₹{finalOrderAmount.toFixed(2)}
                      </strong>
                    </div>

                    <div className="mo-order-actions">

                      <button
                        className="mo-details-button"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      <button
                        className="mo-track-button"
                        onClick={() =>
                          navigate(
                            `/customer/track-order/${order.id}`
                          )
                        }
                      >
                        <Truck size={16} />
                        Track Order
                      </button>

                      <button
                        className={`mo-received-button ${
                          eligible && !received
                            ? "active"
                            : "disabled"
                        }`}
                        disabled={
                          !eligible ||
                          received ||
                          receivingId === order.id
                        }
                        onClick={() =>
                          confirmOrderReceived(order)
                        }
                      >
                        {receivingId === order.id ? (
                          <RefreshCw
                            size={16}
                            className="mo-spin"
                          />
                        ) : (
                          <CheckCircle size={16} />
                        )}

                        {receivingId === order.id
                          ? "Confirming..."
                          : received
                          ? "Received"
                          : "Order Received"}
                      </button>

                      {status === "NEW" && (
                        <button
                          className="mo-cancel-button"
                          onClick={() => cancelOrder(order)}
                          disabled={cancellingId === order.id}
                        >
                          <XCircle size={16} />

                          {cancellingId === order.id
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      )}

                    </div>

                  </div>

                </article>
              );
            })}

          </section>
        )}

        {/* FOOTER */}
        <footer className="mo-footer">
          <h2>VILORA</h2>

          <p>
            Supporting local shops and connecting communities.
          </p>

          <span>
            © {new Date().getFullYear()} VILORA. All rights reserved.
          </span>
        </footer>

      </main>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="mo-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="mo-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="mo-modal-header">

              <div>
                <span>ORDER DETAILS</span>

                <h2>
                  #{selectedOrder.orderCode || selectedOrder.id}
                </h2>
              </div>

              <button
                aria-label="Close"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={20} />
              </button>

            </div>

            {/* ORDER STATUS */}
            <div className="mo-modal-status">

              <span>Order Status</span>

              <strong
                className={`mo-status ${getStatusClass(
                  selectedOrder.status
                )}`}
              >
                {getStatusLabel(selectedOrder.status)}
              </strong>

            </div>

            {/* PRODUCTS */}
            <h3>Products</h3>

            <div className="mo-modal-products">

              {(selectedOrder.items || []).map(
                (item, index) => {
                  const finalUnitPrice =
                    getFinalUnitPrice(item.price);

                  const finalProductTotal =
                    getFinalProductTotal(item);

                  return (
                    <div
                      className="mo-modal-product"
                      key={item.id || index}
                    >

                      {item.imageUrl ? (
                        <img
                          src={imageUrl(item.imageUrl)}
                          alt={item.productName || "Product"}
                        />
                      ) : (
                        <div className="mo-no-image">
                          <ShoppingBag size={22} />
                        </div>
                      )}

                      <div className="mo-modal-product-info">

                        <strong>
                          {item.productName || "Product"}
                        </strong>

                        <span>
                          Quantity: {item.quantity || 1}
                        </span>

                        <span>
                          Unit price: ₹{finalUnitPrice.toFixed(2)}
                        </span>

                      </div>

                      <strong>
                        ₹{finalProductTotal.toFixed(2)}
                      </strong>

                    </div>
                  );
                }
              )}

            </div>

            {/* DELIVERY ADDRESS */}
            <div className="mo-modal-address">

              <MapPin size={20} />

              <div>
                <strong>Delivery Address</strong>

                <p>
                  {selectedOrder.deliveryAddress ||
                    selectedOrder.address ||
                    "Address information is not available."}
                </p>
              </div>

            </div>

            {/* PAYMENT DETAILS */}
            <div className="mo-modal-payment">

              <span>Payment Status</span>

              <strong>
                {getPaymentStatus(selectedOrder)}
              </strong>

              <span>Order Date</span>

              <strong>
                {formatDate(
                  selectedOrder.orderDate ||
                  selectedOrder.createdAt
                )}
              </strong>

            </div>

            {/* FINAL ORDER AMOUNT */}
            <div className="mo-modal-total">

              <span>Final Total Amount</span>

              <strong>
                ₹{getFinalOrderTotal(selectedOrder).toFixed(2)}
              </strong>

            </div>

            {/* CONFIRM RECEIVED */}
            {canConfirmReceived(selectedOrder) && (
              <button
                className="mo-modal-received"
                onClick={() =>
                  confirmOrderReceived(selectedOrder)
                }
                disabled={
                  receivingId === selectedOrder.id
                }
              >
                <CheckCircle size={17} />

                {receivingId === selectedOrder.id
                  ? "Confirming..."
                  : "Confirm Order Received"}
              </button>
            )}

            <button
              className="mo-modal-close"
              onClick={() => setSelectedOrder(null)}
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default MyOrders;
