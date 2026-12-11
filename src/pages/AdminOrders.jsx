
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import axios from "axios";

import {
  RefreshCw,
  PackageCheck,
  Truck,
  Wallet,
  Search,
  CheckCircle,
  Clock,
  IndianRupee,
  X,
  Eye,
  Image as ImageIcon
} from "lucide-react";

import {
  getAdminPayments,
  markOwnerPaid,
  errorMessage
} from "../services/paymentApi";

import "./AdminOrders.css";

const API = "https://villora-backend.onrender.com/api";
const SERVER = "https://villora-backend.onrender.com";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });

const statusLabel = (status) =>
  String(status || "PENDING").replaceAll("_", " ");

const PAID_STATUSES = [
  "OWNER_PAID",
  "OWNER_MONEY_RECEIVED"
];

const DELIVERED_STATUSES = [
  "OWNER_DELIVERED",
  "CUSTOMER_RECEIVED",
  ...PAID_STATUSES
];

// Convert saved QR image path into a browser-accessible URL.
const imageUrl = (path) => {
  if (!path) return "";

  const value = String(path).trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  return `${SERVER}/${value.replace(/^\/+/, "")}`;
};

export default function AdminOrders() {
  const [adminKey, setAdminKey] = useState(
    localStorage.getItem("adminApiKey") || ""
  );

  const [orders, setOrders] = useState([]);
  const [ownerQrCodes, setOwnerQrCodes] = useState({});
  const [payoutReferences, setPayoutReferences] = useState({});

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [payingId, setPayingId] = useState(null);

  const [selectedQr, setSelectedQr] = useState(null);

  // Fetch each owner's saved QR using the Owner Settings API.
  const loadOwnerQrCodes = useCallback(async (paymentOrders) => {
    const emails = [
      ...new Set(
        paymentOrders
          .map((order) => order.ownerEmail)
          .filter(Boolean)
          .map((email) => String(email).trim())
      )
    ];

    const results = await Promise.all(
      emails.map(async (email) => {
        try {
          const response = await axios.get(
            `${API}/owners/profile/email/${encodeURIComponent(email)}`
          );

          const details =
            response.data?.owner || response.data;

          return [
            email.toLowerCase(),
            details?.paymentQr || ""
          ];
        } catch (error) {
          console.error(
            `Unable to load QR for owner ${email}:`,
            error
          );

          return [email.toLowerCase(), ""];
        }
      })
    );

    setOwnerQrCodes((previous) => ({
      ...previous,
      ...Object.fromEntries(results)
    }));
  }, []);

  // Load admin payment records and owner QR images.
  const loadOrders = useCallback(async () => {
    if (!adminKey.trim()) {
      setOrders([]);
      setOwnerQrCodes({});
      setMessage("Enter your Admin API key to load orders.");
      return;
    }

    try {
      setLoading(true);

      const response = await getAdminPayments(
        adminKey.trim()
      );

      const paymentOrders = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.payments)
          ? response.data.payments
          : [];

      setOrders(paymentOrders);

      localStorage.setItem(
        "adminApiKey",
        adminKey.trim()
      );

      setMessage("");

      // Load QR images independently from owner profiles.
      await loadOwnerQrCodes(paymentOrders);
    } catch (error) {
      console.error("Admin orders loading error:", error);
      setMessage(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [adminKey, loadOwnerQrCodes]);

  // Initial load.
  useEffect(() => {
    if (adminKey.trim()) {
      loadOrders();
    }
  }, [loadOrders, adminKey]);

  // Automatic refresh every 15 seconds.
  useEffect(() => {
    if (!adminKey.trim()) return;

    const timer = setInterval(() => {
      loadOrders();
    }, 15000);

    return () => clearInterval(timer);
  }, [adminKey, loadOrders]);

  // Statistics.
  const stats = useMemo(() => {
    const paidOrders = orders.filter((order) =>
      PAID_STATUSES.includes(order.status)
    );

    return {
      total: orders.length,

      delivered: orders.filter((order) =>
        DELIVERED_STATUSES.includes(order.status)
      ).length,

      ready: orders.filter(
        (order) => order.status === "OWNER_DELIVERED"
      ).length,

      paid: paidOrders.length,

      commission: orders.reduce(
        (sum, order) =>
          sum + Number(order.adminCommission || 0),
        0
      ),

      payout: paidOrders.reduce(
        (sum, order) =>
          sum + Number(order.ownerAmount || 0),
        0
      )
    };
  }, [orders]);

  // Search and filters.
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const searchable = [
        order.orderCode,
        order.customerName,
        order.customerEmail,
        order.ownerName,
        order.ownerEmail,
        order.ownerUpiId
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      let matchesFilter = true;

      if (
        filter === "DELIVERED" ||
        filter === "READY"
      ) {
        matchesFilter =
          order.status === "OWNER_DELIVERED";
      }

      if (filter === "PAID") {
        matchesFilter =
          PAID_STATUSES.includes(order.status);
      }

      if (filter === "CUSTOMER_RECEIVED") {
        matchesFilter =
          order.status === "CUSTOMER_RECEIVED";
      }

      return (!query || searchable) && matchesFilter;
    });
  }, [orders, search, filter]);

  // Get QR image for a particular owner.
  const getOwnerQr = (email) => {
    if (!email) return "";

    return ownerQrCodes[String(email).trim().toLowerCase()] || "";
  };

  // Update payout reference.
  const changeReference = (id, value) => {
    setPayoutReferences((previous) => ({
      ...previous,
      [id]: value
    }));
  };

  // Record owner payout.
  const payOwner = async (order) => {
    const reference = String(
      payoutReferences[order.id] || ""
    ).trim();

    if (!reference) {
      setMessage("Enter the owner's UPI transaction reference.");
      return;
    }

    if (!adminKey.trim()) {
      setMessage("Admin API key is missing.");
      return;
    }

    if (order.status !== "OWNER_DELIVERED") {
      setMessage(
        "Owner payout is not available for this status."
      );
      return;
    }

    if (!order.ownerEmail || !order.ownerUpiId) {
      setMessage("Owner email or UPI ID is missing.");
      return;
    }

    if (Number(order.ownerAmount || 0) <= 0) {
      setMessage("Invalid owner payout amount.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm that ${money(order.ownerAmount)} was actually transferred to ${order.ownerName || order.ownerEmail}?`
    );

    if (!confirmed) return;

    try {
      setPayingId(order.id);
      setMessage("");

      await markOwnerPaid(
        order.id,
        reference,
        adminKey.trim()
      );

      setMessage(
        `Owner payment recorded successfully for ${order.orderCode || order.id}.`
      );

      setPayoutReferences((previous) => ({
        ...previous,
        [order.id]: ""
      }));

      await loadOrders();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setPayingId(null);
    }
  };

  return (
    <main className="admin-orders-page">

      {/* HEADER */}
      <header className="admin-orders-header">
        <div>
          <span className="admin-orders-eyebrow">
            VILORA / ADMINISTRATION
          </span>

          <h1>Orders & Payments</h1>

          <p>
            Manage order deliveries, commissions and owner settlements.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "spin" : ""}
          />
          Refresh
        </button>
      </header>

      {/* ADMIN AUTHENTICATION */}
      <section className="admin-key-panel">
        <div className="admin-key-info">
          <Wallet size={23} />

          <div>
            <strong>Admin Authentication</strong>
            <small>
              Enter your admin API key to access payment records.
            </small>
          </div>
        </div>

        <input
          type="password"
          value={adminKey}
          onChange={(event) =>
            setAdminKey(event.target.value)
          }
          placeholder="Enter Admin API key"
        />

        <button
          onClick={loadOrders}
          disabled={loading || !adminKey.trim()}
        >
          {loading ? "Loading..." : "Load Orders"}
        </button>
      </section>

      {/* MESSAGE */}
      {message && (
        <div className="admin-orders-message" role="status">
          <span>{message}</span>

          <button
            onClick={() => setMessage("")}
            aria-label="Close message"
          >
            ×
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="admin-stats-grid">
        <Stat
          icon={<PackageCheck />}
          label="Total Records"
          value={stats.total}
          color="blue"
        />

        <Stat
          icon={<Truck />}
          label="Delivered Orders"
          value={stats.delivered}
          color="orange"
        />

        <Stat
          icon={<Clock />}
          label="Ready for Payout"
          value={stats.ready}
          color="purple"
        />

        <Stat
          icon={<CheckCircle />}
          label="Paid Owners"
          value={stats.paid}
          color="green"
        />
      </section>

      {/* FINANCIAL SUMMARY */}
      <section className="admin-finance-grid">
        <div className="admin-finance-card commission-card">
          <span>
            <IndianRupee size={18} />
            Admin Commission (10%)
          </span>

          <strong>{money(stats.commission)}</strong>

          <small>
            Total commission across all payment records
          </small>
        </div>

        <div className="admin-finance-card payout-card">
          <span>
            <Wallet size={18} />
            Owner Payouts (90%)
          </span>

          <strong>{money(stats.payout)}</strong>

          <small>
            Total recorded owner payments
          </small>
        </div>
      </section>

      {/* SEARCH AND FILTER */}
      <section className="admin-table-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search order, customer, owner..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value)
          }
        >
          <option value="ALL">All Records</option>
          <option value="DELIVERED">Owner Delivered</option>
          <option value="READY">Ready for Payout</option>
          <option value="CUSTOMER_RECEIVED">
            Customer Received
          </option>
          <option value="PAID">Owner Paid</option>
        </select>
      </section>

      {/* ORDER MANAGEMENT TABLE */}
      <section className="admin-table-section">
        <div className="admin-section-heading">
          <div>
            <h2>Order Management</h2>

            <p>
              View customers, shop owners and payment information.
            </p>
          </div>

          <span>{filteredOrders.length} Records</span>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Order Details</th>
                <th>Customer</th>
                <th>Shop Owner</th>
                <th>Order Amount</th>
                <th>Commission</th>
                <th>Owner Amount</th>
                <th>Delivery Status</th>
                <th>Payment Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>
                      #{order.orderCode || order.id}
                    </strong>

                    <small>ID: {order.id}</small>

                    <small>
                      {order.createdAt
                        ? new Date(
                            order.createdAt
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </small>
                  </td>

                  <td>
                    <strong>
                      {order.customerName || "Customer"}
                    </strong>

                    <small>
                      {order.customerEmail || "-"}
                    </small>

                    <small>
                      UPI: {order.customerTransactionId || "-"}
                    </small>
                  </td>

                  <td>
                    <strong>
                      {order.ownerName || "Shop Owner"}
                    </strong>

                    <small>
                      {order.ownerEmail || "-"}
                    </small>

                    <small>
                      {order.ownerUpiId || "No UPI ID"}
                    </small>
                  </td>

                  <td>{money(order.orderAmount)}</td>

                  <td className="commission-value">
                    {money(order.adminCommission)}
                  </td>

                  <td className="owner-value">
                    {money(order.ownerAmount)}
                  </td>

                  <td>
                    <Status status={order.status} />
                  </td>

                  <td>
                    {PAID_STATUSES.includes(order.status) ? (
                      <span className="admin-table-badge success">
                        <CheckCircle size={14} />
                        Paid
                      </span>
                    ) : order.status === "OWNER_DELIVERED" ? (
                      <span className="admin-table-badge warning">
                        <Clock size={14} />
                        Awaiting payout
                      </span>
                    ) : (
                      <span className="admin-table-badge neutral">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="8" className="admin-empty-cell">
                    <PackageCheck size={34} />

                    <strong>No matching records found</strong>

                    <span>
                      Try changing your search or filter.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* OWNER PAYOUT MANAGEMENT */}
      <section className="admin-table-section payout-table-section">
        <div className="admin-section-heading">
          <div>
            <h2>Owner Payout Management</h2>

            <p>
              View the owner's saved QR code, transfer the 90% share
              and record the transaction reference.
            </p>
          </div>

          <span>{stats.ready} Pending</span>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-data-table payout-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Owner</th>
                <th>Owner UPI / QR Code</th>
                <th>Order Amount</th>
                <th>Commission</th>
                <th>Payable Amount</th>
                <th>Transaction Reference</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {orders
                .filter(
                  (order) =>
                    order.status === "OWNER_DELIVERED"
                )
                .map((order) => {
                  const savedQr = getOwnerQr(
                    order.ownerEmail
                  );

                  const qrUrl = imageUrl(savedQr);

                  return (
                    <tr key={order.id}>
                      <td>
                        <strong>
                          #{order.orderCode || order.id}
                        </strong>

                        <small>
                          Payment ID: {order.id}
                        </small>
                      </td>

                      <td>
                        <strong>
                          {order.ownerName || "Shop Owner"}
                        </strong>

                        <small>
                          {order.ownerEmail || "-"}
                        </small>
                      </td>

                      {/* OWNER UPI AND ACTUAL PROFILE QR */}
                      <td>
                        <div className="admin-owner-payment-details">
                          <strong>
                            {order.ownerUpiId || "UPI ID unavailable"}
                          </strong>

                          {qrUrl ? (
                            <button
                              type="button"
                              className="admin-owner-qr-button"
                              onClick={() =>
                                setSelectedQr({
                                  owner:
                                    order.ownerName || "Shop Owner",
                                  upi:
                                    order.ownerUpiId || "",
                                  image: qrUrl
                                })
                              }
                            >
                              <img
                                src={qrUrl}
                                alt={`${order.ownerName || "Owner"} payment QR`}
                                className="admin-owner-qr"
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    "none";
                                }}
                              />

                              <span>
                                <Eye size={14} />
                                View Owner QR
                              </span>
                            </button>
                          ) : (
                            <div className="admin-no-qr">
                              <ImageIcon size={16} />
                              QR code not uploaded
                            </div>
                          )}
                        </div>
                      </td>

                      <td>{money(order.orderAmount)}</td>

                      <td className="commission-value">
                        {money(order.adminCommission)}
                      </td>

                      <td className="owner-value">
                        {money(order.ownerAmount)}
                      </td>

                      <td>
                        <input
                          className="payout-reference-input"
                          value={
                            payoutReferences[order.id] || ""
                          }
                          onChange={(event) =>
                            changeReference(
                              order.id,
                              event.target.value
                            )
                          }
                          placeholder="UPI reference"
                        />
                      </td>

                      <td>
                        <button
                          className="admin-pay-button"
                          onClick={() => payOwner(order)}
                          disabled={
                            payingId === order.id ||
                            !order.ownerUpiId ||
                            !payoutReferences[
                              order.id
                            ]?.trim()
                          }
                        >
                          <Wallet size={15} />

                          {payingId === order.id
                            ? "Saving..."
                            : "Pay Owner"}
                        </button>
                      </td>
                    </tr>
                  );
                })}

              {stats.ready === 0 && (
                <tr>
                  <td colSpan="8" className="admin-empty-cell">
                    <CheckCircle size={32} />

                    <strong>No pending owner payouts</strong>

                    <span>
                      Delivered orders awaiting payout will appear here.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-payout-note">
          <Wallet size={18} />

          <span>
            Scan the owner's QR code or use their UPI ID.
            Transfer the amount first, then enter the transaction
            reference. This application records the payment; it
            does not itself transfer money.
          </span>
        </div>
      </section>

      {/* DELIVERY AND SETTLEMENT TRACKING */}
      <section className="admin-table-section">
        <div className="admin-section-heading">
          <div>
            <h2>Delivery & Settlement Tracking</h2>

            <p>
              Track each order's current settlement stage.
            </p>
          </div>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-data-table progress-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Admin Verified</th>
                <th>Owner Delivered</th>
                <th>Customer Received</th>
                <th>Owner Paid</th>
                <th>Owner Confirmation</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const status = order.status;

                const delivered =
                  DELIVERED_STATUSES.includes(status);

                const customerReceived = [
                  "CUSTOMER_RECEIVED",
                  ...PAID_STATUSES
                ].includes(status);

                const paid =
                  PAID_STATUSES.includes(status);

                const ownerReceived =
                  status === "OWNER_MONEY_RECEIVED";

                return (
                  <tr key={order.id}>
                    <td>
                      <strong>
                        #{order.orderCode || order.id}
                      </strong>
                    </td>

                    <ProgressCell
                      done={true}
                      label="Verified"
                    />

                    <ProgressCell
                      done={delivered}
                      label="Delivered"
                    />

                    <ProgressCell
                      done={customerReceived}
                      label="Received"
                    />

                    <ProgressCell
                      done={paid}
                      label="Paid"
                    />

                    <ProgressCell
                      done={ownerReceived}
                      label="Confirmed"
                    />
                  </tr>
                );
              })}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="admin-empty-cell">
                    No tracking records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* OWNER QR PREVIEW MODAL */}
      {selectedQr && (
        <div
          className="admin-qr-modal-overlay"
          onClick={() => setSelectedQr(null)}
        >
          <div
            className="admin-qr-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="admin-qr-close"
              onClick={() => setSelectedQr(null)}
              aria-label="Close QR preview"
            >
              <X size={22} />
            </button>

            <span className="admin-orders-eyebrow">
              VILORA OWNER PAYMENT
            </span>

            <h2>{selectedQr.owner}</h2>

            <p>{selectedQr.upi || "UPI ID unavailable"}</p>

            <img
              src={selectedQr.image}
              alt={`${selectedQr.owner} payment QR code`}
              className="admin-qr-large"
            />

            <span className="admin-qr-caption">
              Scan this QR code using your UPI application.
            </span>

            <button
              type="button"
              className="admin-qr-done"
              onClick={() => setSelectedQr(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

// STATISTICS CARD
function Stat({ icon, label, value, color }) {
  return (
    <div className="admin-stat-card">
      <div className={`admin-stat-icon ${color}`}>
        {icon}
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

// ORDER STATUS
function Status({ status }) {
  const value = status || "PENDING";

  let type = "neutral";

  if (value === "OWNER_DELIVERED") type = "warning";
  if (value === "CUSTOMER_RECEIVED") type = "info";

  if (PAID_STATUSES.includes(value)) {
    type = "success";
  }

  return (
    <span className={`admin-table-badge ${type}`}>
      {statusLabel(value)}
    </span>
  );
}

// PROGRESS STATUS
function ProgressCell({ done, label }) {
  return (
    <td>
      <span
        className={`admin-progress-badge ${
          done ? "done" : "waiting"
        }`}
      >
        {done ? (
          <CheckCircle size={15} />
        ) : (
          <Clock size={15} />
        )}

        {label}
      </span>
    </td>
  );
}
