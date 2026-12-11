
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Settings,
  RefreshCw,
  ShieldCheck,
  Upload,
  Wallet,
  Search,
  Eye,
  X,
  CheckCircle,
  IndianRupee,
  Clock,
  AlertCircle,
  CreditCard,
  Package,
  Truck,
  UserRound,
  FileText,
  QrCode,
  Copy,
  Save,
} from "lucide-react";

import {
  getAdminKey,
  getSettings,
  saveSettings,
  getAdminPayments,
  verifyPayment,
  markOwnerPaid,
  errorMessage,
} from "../services/paymentApi";

import "./AdminPayments.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getStatusLabel = (status) => {
  const labels = {
    WAITING_ADMIN_VERIFICATION: "Waiting for verification",
    ORDER_CONFIRMED: "Payment verified",
    OWNER_DELIVERED: "Delivered",
    CUSTOMER_RECEIVED: "Customer received",
    OWNER_PAID: "Owner paid",
    OWNER_MONEY_RECEIVED: "Payout completed",
  };

  return labels[status] || status || "Unknown";
};

const getStatusClass = (status) => {
  const classes = {
    WAITING_ADMIN_VERIFICATION: "pending",
    ORDER_CONFIRMED: "verified",
    OWNER_DELIVERED: "delivered",
    CUSTOMER_RECEIVED: "received",
    OWNER_PAID: "paid",
    OWNER_MONEY_RECEIVED: "completed",
  };

  return classes[status] || "unknown";
};

const isPaymentVerified = (payment) =>
  [
    "ORDER_CONFIRMED",
    "OWNER_DELIVERED",
    "CUSTOMER_RECEIVED",
    "OWNER_PAID",
    "OWNER_MONEY_RECEIVED",
  ].includes(payment?.status);

const canVerifyPayment = (payment) =>
  payment?.status === "WAITING_ADMIN_VERIFICATION";

const getPaymentId = (payment) =>
  payment?.id ?? payment?.paymentId ?? payment?._id;

const getOwnerAmount = (payment) =>
  payment?.ownerAmount ??
  payment?.ownerPayable ??
  payment?.ownerShare ??
  0;

const getAdminAmount = (payment) =>
  payment?.adminCommission ??
  payment?.adminShare ??
  payment?.adminAmount ??
  0;

const getOrderAmount = (payment) =>
  payment?.orderAmount ??
  payment?.totalAmount ??
  payment?.amount ??
  0;

const getPaymentsArray = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.payments)) return response.payments;
  if (Array.isArray(response?.data?.payments)) {
    return response.data.payments;
  }

  return [];
};

const getSettingsObject = (response) =>
  response?.data && !Array.isArray(response.data)
    ? response.data
    : response || {};

export default function AdminPayments() {
  const [adminKey, setAdminKey] = useState(() => getAdminKey());

  const [settings, setSettings] = useState({
    adminUpiId: "",
    adminQrImage: "",
    payeeName: "",
  });

  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showPaymentSettings, setShowPaymentSettings] =
    useState(false);

  const [selectedPayment, setSelectedPayment] = useState(null);

  const [transactionIds, setTransactionIds] = useState({});

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [qrFileName, setQrFileName] = useState("");

  const showMessage = useCallback((type, text) => {
    setMessage({ type, text });
  }, []);

  // LOAD PAYMENT DATA
  const loadPayments = useCallback(
    async (showLoader = true) => {
      const key = adminKey.trim();

      if (!key) {
        setLoading(false);
        setPayments([]);
        return;
      }

      if (showLoader) setLoading(true);

      try {
        const [settingsResponse, paymentsResponse] =
          await Promise.all([
            getSettings(),
            getAdminPayments(key),
          ]);

        const loadedSettings =
          getSettingsObject(settingsResponse);

        setSettings({
          adminUpiId: loadedSettings.adminUpiId || "",
          adminQrImage: loadedSettings.adminQrImage || "",
          payeeName: loadedSettings.payeeName || "",
        });

        const paymentList =
          getPaymentsArray(paymentsResponse);

        setPayments(paymentList);

        setSelectedPayment((current) => {
          if (!current) return null;

          const currentId = getPaymentId(current);

          return (
            paymentList.find(
              (payment) =>
                String(getPaymentId(payment)) ===
                String(currentId)
            ) || current
          );
        });
      } catch (error) {
        const status = error?.response?.status;

        if (status === 401) {
          showMessage(
            "error",
            "Unauthorized: Your Admin API Key was rejected. Check the Render ADMIN_API_KEY setting."
          );
        } else if (status === 403) {
          showMessage(
            "error",
            "Access forbidden. Check your backend authentication."
          );
        } else {
          showMessage(
            "error",
            errorMessage(error) ||
              "Unable to load payment data."
          );
        }
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [adminKey, showMessage]
  );

  // INITIAL LOAD AND REFRESH
  useEffect(() => {
    if (!adminKey.trim()) {
      setLoading(false);
      setPayments([]);
      return undefined;
    }

    loadPayments(true);

    const interval = window.setInterval(() => {
      loadPayments(false);
    }, 15000);

    return () => window.clearInterval(interval);
  }, [adminKey, loadPayments]);

  // SUMMARY
  const pendingCount = useMemo(
    () => payments.filter(canVerifyPayment).length,
    [payments]
  );

  const verifiedCount = useMemo(
    () => payments.filter(isPaymentVerified).length,
    [payments]
  );

  const completedCount = useMemo(
    () =>
      payments.filter(
        (payment) =>
          payment.status === "OWNER_MONEY_RECEIVED"
      ).length,
    [payments]
  );

  const totalAmount = useMemo(
    () =>
      payments.reduce(
        (total, payment) =>
          total + Number(getOrderAmount(payment) || 0),
        0
      ),
    [payments]
  );

  // SEARCH AND FILTER
  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        [
          payment.orderCode,
          payment.id,
          payment.customerName,
          payment.customerEmail,
          payment.ownerName,
          payment.ownerEmail,
          payment.customerTransactionId,
          payment.ownerPayoutTransactionId,
          payment.ownerUpiId,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const matchesStatus =
        statusFilter === "ALL" ||
        payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  // SETTINGS
  const handleSettingsChange = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // QR UPLOAD
  const handleQrUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("error", "Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      showMessage(
        "error",
        "QR image must be smaller than 1 MB."
      );
      event.target.value = "";
      return;
    }

    setQrFileName(file.name);

    const reader = new FileReader();

    reader.onload = () => {
      setSettings((previous) => ({
        ...previous,
        adminQrImage: reader.result,
      }));
    };

    reader.onerror = () => {
      showMessage(
        "error",
        "Unable to read the QR image."
      );
    };

    reader.readAsDataURL(file);
  };

  // SAVE SETTINGS AND ADMIN KEY
  const handleSaveSettings = async (event) => {
    event.preventDefault();

    const key = adminKey.trim();

    if (!key) {
      showMessage(
        "error",
        "Please enter the Admin API Key."
      );
      return;
    }

    if (!settings.adminUpiId.trim()) {
      showMessage("error", "Please enter Admin UPI ID.");
      return;
    }

    if (!settings.payeeName.trim()) {
      showMessage("error", "Please enter payee name.");
      return;
    }

    setSaving(true);

    try {
      await saveSettings(
        {
          adminUpiId: settings.adminUpiId.trim(),
          adminQrImage: settings.adminQrImage,
          payeeName: settings.payeeName.trim(),
        },
        key
      );

      // Save only after backend accepts the key.
      localStorage.setItem("adminKey", key);
      localStorage.setItem("adminApiKey", key);

      setAdminKey(key);

      showMessage(
        "success",
        "Payment settings saved successfully."
      );

      setShowPaymentSettings(false);

      await loadPayments(false);
    } catch (error) {
      if (error?.response?.status === 401) {
        showMessage(
          "error",
          "Invalid Admin API Key. Check that it matches Render ADMIN_API_KEY."
        );
      } else {
        showMessage(
          "error",
          errorMessage(error) ||
            "Unable to save payment settings."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // VERIFY PAYMENT
  const handleVerifyPayment = async (payment) => {
    const paymentId = getPaymentId(payment);

    if (!paymentId) {
      showMessage("error", "Payment ID is missing.");
      return;
    }

    if (!canVerifyPayment(payment)) {
      showMessage(
        "error",
        "This payment cannot be verified."
      );
      return;
    }

    if (
      !window.confirm(
        `Verify customer payment for order ${payment.orderCode || paymentId}?`
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      await verifyPayment(paymentId, adminKey);

      await loadPayments(false);

      showMessage(
        "success",
        "Payment verified successfully."
      );
    } catch (error) {
      showMessage(
        "error",
        errorMessage(error) ||
          "Payment verification failed."
      );
    } finally {
      setBusy(false);
    }
  };

  // OWNER PAYOUT
  const handleOwnerPayout = async (payment) => {
    const paymentId = getPaymentId(payment);

    const transactionId =
      transactionIds[paymentId]?.trim();

    if (!transactionId) {
      showMessage(
        "error",
        "Enter the owner payout transaction ID."
      );
      return;
    }

    // This matches the PaymentController payout condition.
    if (payment.status !== "OWNER_DELIVERED") {
      showMessage(
        "error",
        "Owner payout is available after the owner delivers the order."
      );
      return;
    }

    if (
      !window.confirm(
        `Confirm transfer of ${money(getOwnerAmount(payment))} to the owner?`
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      await markOwnerPaid(
        paymentId,
        transactionId,
        adminKey
      );

      await loadPayments(false);

      showMessage(
        "success",
        "Owner payout recorded successfully."
      );
    } catch (error) {
      showMessage(
        "error",
        errorMessage(error) ||
          "Unable to record owner payout."
      );
    } finally {
      setBusy(false);
    }
  };

  // COPY
  const copyText = async (value) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(String(value));
      showMessage("success", "Copied to clipboard.");
    } catch {
      showMessage("error", "Unable to copy this value.");
    }
  };

  const closeSettings = () => {
    if (!saving) setShowPaymentSettings(false);
  };

  const openDetails = (payment) => {
    setSelectedPayment(payment);
  };

  const closeDetails = () => {
    setSelectedPayment(null);
  };

  return (
    <div className="admin-payments-page">

      {/* HEADER */}
      <div className="payments-page-header">
        <div className="payments-heading">
          <div className="payments-heading-icon">
            <Wallet size={25} />
          </div>

          <div>
            <h1>Payment Management</h1>
            <p>
              Manage customer payments, verification and owner payouts.
            </p>
          </div>
        </div>

        <div className="payment-header-actions">
          <button
            type="button"
            className="payment-settings-top-btn"
            onClick={() => setShowPaymentSettings(true)}
          >
            <Settings size={18} />
            Payment Settings
          </button>

          <button
            type="button"
            className="payment-refresh-btn"
            onClick={() => loadPayments(true)}
            disabled={loading || !adminKey.trim()}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* MESSAGE */}
      {message.text && (
        <div className={`payment-alert ${message.type}`}>
          {message.type === "success" ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{message.text}</span>

          <button
            type="button"
            onClick={() => setMessage({ type: "", text: "" })}
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="payment-summary-grid">
        <div className="payment-summary-card">
          <div className="summary-card-icon blue">
            <Wallet size={21} />
          </div>
          <div>
            <span>Total Transactions</span>
            <h2>{payments.length}</h2>
            <small>All payment records</small>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="summary-card-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Verification</span>
            <h2>{pendingCount}</h2>
            <small>Awaiting admin approval</small>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="summary-card-icon green">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Verified Payments</span>
            <h2>{verifiedCount}</h2>
            <small>Customer payments verified</small>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="summary-card-icon purple">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed Payouts</span>
            <h2>{completedCount}</h2>
            <small>Owner receipt confirmed</small>
          </div>
        </div>
      </div>

      {/* TOTAL */}
      <div className="payment-total-banner">
        <div className="payment-total-icon">
          <IndianRupee size={23} />
        </div>
        <div>
          <span>Total Order Payment Amount</span>
          <h2>{money(totalAmount)}</h2>
        </div>
      </div>

      {/* TRANSACTIONS */}
      <section className="payments-table-section">
        <div className="payments-table-header">
          <div>
            <h2>All Payment Transactions</h2>
            <p>
              Review, verify and manage every payment transaction.
            </p>
          </div>

          <span className="transaction-count">
            {filteredPayments.length} transactions
          </span>
        </div>

        <div className="payments-toolbar">
          <div className="payment-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search order, customer, owner or transaction ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="payment-status-filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="ALL">All Statuses</option>
            <option value="WAITING_ADMIN_VERIFICATION">
              Waiting Verification
            </option>
            <option value="ORDER_CONFIRMED">
              Payment Verified
            </option>
            <option value="OWNER_DELIVERED">
              Owner Delivered
            </option>
            <option value="CUSTOMER_RECEIVED">
              Customer Received
            </option>
            <option value="OWNER_PAID">Owner Paid</option>
            <option value="OWNER_MONEY_RECEIVED">
              Payout Completed
            </option>
          </select>
        </div>

        <div className="payments-table-wrapper">
          {!adminKey.trim() ? (
            <div className="payments-empty-state">
              <ShieldCheck size={35} />
              <h3>Admin authentication required</h3>
              <p>
                Open Payment Settings and enter your Admin API Key.
              </p>
              <button
                type="button"
                className="payment-settings-top-btn"
                onClick={() => setShowPaymentSettings(true)}
              >
                <Settings size={17} />
                Enter Admin Key
              </button>
            </div>
          ) : loading ? (
            <div className="payments-empty-state">
              <RefreshCw className="spin" size={28} />
              <h3>Loading payments...</h3>
              <p>Please wait while transactions are loaded.</p>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="payments-empty-state">
              <FileText size={35} />
              <h3>No payment transactions found</h3>
              <p>
                Payment records will appear here when available.
              </p>
            </div>
          ) : (
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Order Details</th>
                  <th>Customer</th>
                  <th>Owner</th>
                  <th>Order Amount</th>
                  <th>Admin Share</th>
                  <th>Owner Amount</th>
                  <th>Payment Status</th>
                  <th>Verification</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment, index) => {
                  const paymentId = getPaymentId(payment);
                  const verified = isPaymentVerified(payment);
                  const canVerify = canVerifyPayment(payment);

                  return (
                    <tr key={paymentId || index}>
                      <td>
                        <div className="payment-order-cell">
                          <strong>
                            {payment.orderCode ||
                              `PAY-${paymentId || index}`}
                          </strong>
                          <small>
                            {formatDate(payment.createdAt)}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className="payment-person-cell">
                          <div className="person-avatar customer-avatar">
                            <UserRound size={16} />
                          </div>
                          <div>
                            <strong>
                              {payment.customerName || "Customer"}
                            </strong>
                            <small>
                              {payment.customerEmail || "—"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="payment-person-cell">
                          <div className="person-avatar owner-avatar">
                            <Package size={16} />
                          </div>
                          <div>
                            <strong>
                              {payment.ownerName || "Owner"}
                            </strong>
                            <small>
                              {payment.ownerEmail || "—"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td className="amount-cell">
                        {money(getOrderAmount(payment))}
                      </td>

                      <td className="amount-cell admin-share-cell">
                        {money(getAdminAmount(payment))}
                      </td>

                      <td className="amount-cell owner-share-cell">
                        {money(getOwnerAmount(payment))}
                      </td>

                      <td>
                        <span
                          className={`payment-status-badge ${getStatusClass(payment.status)}`}
                        >
                          {getStatusLabel(payment.status)}
                        </span>
                      </td>

                      <td>
                        {verified ? (
                          <button
                            type="button"
                            className="verify-payment-btn verified"
                            disabled
                          >
                            <CheckCircle size={15} />
                            Verified
                          </button>
                        ) : canVerify ? (
                          <button
                            type="button"
                            className="verify-payment-btn active"
                            disabled={busy}
                            onClick={() =>
                              handleVerifyPayment(payment)
                            }
                          >
                            <ShieldCheck size={15} />
                            Verify Payment
                          </button>
                        ) : (
                          <span className="verification-review">
                            <AlertCircle size={14} />
                            Review status
                          </span>
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="payment-view-btn"
                          onClick={() => openDetails(payment)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* PAYMENT INSTRUCTIONS */}
      <section className="payment-instructions-section">
        <div className="instructions-heading">
          <div className="instructions-icon">
            <AlertCircle size={21} />
          </div>
          <div>
            <h2>Payment Processing Instructions</h2>
            <p>
              Follow the correct order of payment verification and payout.
            </p>
          </div>
        </div>

        <div className="payment-instruction-list">
          {[
            ["Customer Makes Payment", "Customer pays using the configured Admin UPI ID or QR code."],
            ["Admin Verifies Payment", "Check the actual customer transaction and verify the payment."],
            ["Owner Delivers the Order", "The owner delivers the order and updates delivery status."],
            ["Customer Confirms Receipt", "Customer confirms that the order has been received."],
            ["Admin Pays the Owner", "Transfer the owner's payable amount and record the payout transaction ID."],
            ["Owner Confirms Receipt", "The owner confirms receipt of the payout."],
          ].map(([title, description], index) => (
            <div className="instruction-item" key={title}>
              <span className="instruction-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PAYMENT SETTINGS MODAL */}
      {showPaymentSettings && (
        <div
          className="payment-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSettings();
            }
          }}
        >
          <div
            className="payment-modal payment-settings-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-settings-title"
          >
            <div className="payment-modal-header">
              <div className="modal-heading-content">
                <div className="modal-heading-icon">
                  <Settings size={21} />
                </div>
                <div>
                  <h2 id="payment-settings-title">
                    Payment Settings
                  </h2>
                  <p>
                    Manage the payment destination for customer payments.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeSettings}
                disabled={saving}
                aria-label="Close payment settings"
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="payment-settings-form"
              onSubmit={handleSaveSettings}
            >
              <div className="settings-field">
                <label>Admin API Key</label>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(event) =>
                    setAdminKey(event.target.value)
                  }
                  placeholder="Enter new Admin API Key"
                  autoComplete="new-password"
                  required
                />
                <small>
                  Must match the ADMIN_API_KEY configured on your backend.
                </small>
              </div>

              <div className="settings-field">
                <label>Payee Display Name</label>
                <input
                  type="text"
                  value={settings.payeeName}
                  onChange={(event) =>
                    handleSettingsChange(
                      "payeeName",
                      event.target.value
                    )
                  }
                  placeholder="Enter payee name"
                  required
                />
              </div>

              <div className="settings-field">
                <label>Admin UPI ID</label>
                <div className="upi-input-wrapper">
                  <input
                    type="text"
                    value={settings.adminUpiId}
                    onChange={(event) =>
                      handleSettingsChange(
                        "adminUpiId",
                        event.target.value
                      )
                    }
                    placeholder="example@upi"
                    required
                  />
                  {settings.adminUpiId && (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(settings.adminUpiId)
                      }
                      title="Copy UPI ID"
                    >
                      <Copy size={17} />
                    </button>
                  )}
                </div>
              </div>

              <div className="settings-field">
                <label>Admin QR Code</label>
                <label className="qr-upload-area">
                  <Upload size={22} />
                  <strong>Upload QR Code</strong>
                  <span>
                    PNG, JPG or WEBP. Maximum file size: 1 MB.
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleQrUpload}
                  />
                </label>

                {qrFileName && (
                  <small className="qr-file-name">
                    Selected: {qrFileName}
                  </small>
                )}
              </div>

              {settings.adminQrImage && (
                <div className="qr-preview-section">
                  <div className="qr-preview-heading">
                    <QrCode size={18} />
                    <strong>Current Payment QR Code</strong>
                  </div>

                  <img
                    src={settings.adminQrImage}
                    alt="Admin payment QR code"
                    className="admin-qr-preview"
                  />

                  <button
                    type="button"
                    className="remove-qr-btn"
                    onClick={() => {
                      setSettings((previous) => ({
                        ...previous,
                        adminQrImage: "",
                      }));
                      setQrFileName("");
                    }}
                  >
                    <X size={15} />
                    Remove QR
                  </button>
                </div>
              )}

              <div className="settings-transaction-info">
                <h3>Transaction Overview</h3>
                <div className="settings-info-grid">
                  <div>
                    <span>Total Transactions</span>
                    <strong>{payments.length}</strong>
                  </div>
                  <div>
                    <span>Pending Verification</span>
                    <strong>{pendingCount}</strong>
                  </div>
                  <div>
                    <span>Verified Payments</span>
                    <strong>{verifiedCount}</strong>
                  </div>
                  <div>
                    <span>Completed Payouts</span>
                    <strong>{completedCount}</strong>
                  </div>
                </div>
              </div>

              <div className="payment-settings-actions">
                <button
                  type="button"
                  className="settings-cancel-btn"
                  onClick={closeSettings}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw size={17} className="spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Payment Settings
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT DETAILS MODAL */}
      {selectedPayment && (
        <div
          className="payment-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div
            className="payment-modal payment-details-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
          >
            <div className="payment-modal-header">
              <div className="modal-heading-content">
                <div className="modal-heading-icon">
                  <FileText size={21} />
                </div>
                <div>
                  <h2 id="payment-details-title">
                    Payment Transaction Details
                  </h2>
                  <p>
                    Order: {selectedPayment.orderCode ||
                      getPaymentId(selectedPayment)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeDetails}
                aria-label="Close payment details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="payment-details-content">
              <div className="details-status-row">
                <span>Current Payment Status</span>
                <span
                  className={`payment-status-badge ${getStatusClass(selectedPayment.status)}`}
                >
                  {getStatusLabel(selectedPayment.status)}
                </span>
              </div>

              <div className="details-section">
                <h3>
                  <Package size={17} />
                  Order Information
                </h3>
                <div className="details-grid">
                  <div>
                    <span>Order ID</span>
                    <strong>
                      {selectedPayment.orderCode ||
                        getPaymentId(selectedPayment) || "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Payment Record ID</span>
                    <strong>
                      {getPaymentId(selectedPayment) || "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Order Date</span>
                    <strong>
                      {formatDate(selectedPayment.createdAt)}
                    </strong>
                  </div>
                  <div>
                    <span>Order Status</span>
                    <strong>
                      {selectedPayment.orderStatus || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>
                  <UserRound size={17} />
                  Customer Information
                </h3>
                <div className="details-grid">
                  <div>
                    <span>Customer Name</span>
                    <strong>
                      {selectedPayment.customerName || "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Customer Email</span>
                    <strong>
                      {selectedPayment.customerEmail || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>
                  <Truck size={17} />
                  Owner Information
                </h3>
                <div className="details-grid">
                  <div>
                    <span>Owner Name</span>
                    <strong>
                      {selectedPayment.ownerName || "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Owner Email</span>
                    <strong>
                      {selectedPayment.ownerEmail || "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Owner UPI ID</span>
                    <strong>
                      {selectedPayment.ownerUpiId || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>
                  <CreditCard size={17} />
                  Customer Payment Transaction
                </h3>
                <div className="details-grid">
                  <div>
                    <span>Customer Transaction ID</span>
                    <strong className="transaction-id-value">
                      {selectedPayment.customerTransactionId ||
                        "Not provided"}
                    </strong>
                  </div>
                  <div>
                    <span>Payment Method</span>
                    <strong>
                      {selectedPayment.paymentMethod || "UPI"}
                    </strong>
                  </div>
                  <div>
                    <span>Split Status</span>
                    <strong>
                      {selectedPayment.splitStatus || "—"}
                    </strong>
                  </div>
                </div>

                {selectedPayment.customerTransactionId && (
                  <button
                    type="button"
                    className="copy-transaction-btn"
                    onClick={() =>
                      copyText(
                        selectedPayment.customerTransactionId
                      )
                    }
                  >
                    <Copy size={15} />
                    Copy Customer Transaction ID
                  </button>
                )}
              </div>

              <div className="details-section">
                <h3>
                  <IndianRupee size={17} />
                  Payment Breakdown
                </h3>
                <div className="payment-breakdown">
                  <div>
                    <span>Customer Order Amount</span>
                    <strong>
                      {money(getOrderAmount(selectedPayment))}
                    </strong>
                  </div>
                  <div>
                    <span>Admin Commission</span>
                    <strong>
                      {money(getAdminAmount(selectedPayment))}
                    </strong>
                  </div>
                  <div className="owner-payable-row">
                    <span>Owner Payable Amount</span>
                    <strong>
                      {money(getOwnerAmount(selectedPayment))}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>
                  <Wallet size={17} />
                  Owner Payout Information
                </h3>
                <div className="details-grid">
                  <div>
                    <span>Owner Payout Transaction ID</span>
                    <strong className="transaction-id-value">
                      {selectedPayment.ownerPayoutTransactionId ||
                        "Not paid"}
                    </strong>
                  </div>
                  <div>
                    <span>Payout Status</span>
                    <strong>
                      {selectedPayment.status === "OWNER_MONEY_RECEIVED"
                        ? "Owner confirmed receipt"
                        : selectedPayment.status === "OWNER_PAID"
                          ? "Waiting for owner confirmation"
                          : "Not completed"}
                    </strong>
                  </div>
                </div>
              </div>

              {canVerifyPayment(selectedPayment) && (
                <div className="details-action-box">
                  <div>
                    <strong>
                      Customer payment is awaiting verification.
                    </strong>
                    <p>
                      Verify only after checking the actual transaction.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="verify-payment-btn active"
                    disabled={busy}
                    onClick={() =>
                      handleVerifyPayment(selectedPayment)
                    }
                  >
                    <ShieldCheck size={16} />
                    Verify Payment
                  </button>
                </div>
              )}

              {isPaymentVerified(selectedPayment) && (
                <div className="details-action-box verified-action-box">
                  <div>
                    <strong>Customer payment verified</strong>
                    <p>
                      This transaction has passed admin verification.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="verify-payment-btn verified"
                    disabled
                  >
                    <CheckCircle size={16} />
                    Verified
                  </button>
                </div>
              )}

              {selectedPayment.status === "OWNER_DELIVERED" && (
                <div className="owner-payout-action">
                  <h3>Pay Owner</h3>
                  <p>
                    Enter the transaction ID after transferring{" "}
                    <strong>
                      {money(getOwnerAmount(selectedPayment))}
                    </strong>{" "}
                    to the owner's UPI account.
                  </p>

                  <input
                    type="text"
                    placeholder="Enter owner payout transaction ID"
                    value={
                      transactionIds[getPaymentId(selectedPayment)] || ""
                    }
                    onChange={(event) =>
                      setTransactionIds((previous) => ({
                        ...previous,
                        [getPaymentId(selectedPayment)]:
                          event.target.value,
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="owner-payout-btn"
                    disabled={busy}
                    onClick={() =>
                      handleOwnerPayout(selectedPayment)
                    }
                  >
                    <Wallet size={17} />
                    {busy ? "Processing..." : "Confirm Owner Payment"}
                  </button>
                </div>
              )}

              {selectedPayment.status === "OWNER_PAID" && (
                <div className="owner-payout-waiting">
                  <Clock size={18} />
                  Waiting for the owner to confirm receipt.
                </div>
              )}

              {selectedPayment.status === "OWNER_MONEY_RECEIVED" && (
                <div className="owner-payout-complete">
                  <CheckCircle size={18} />
                  Owner has confirmed receipt. Payment process completed.
                </div>
              )}
            </div>

            <div className="payment-details-footer">
              <button
                type="button"
                className="settings-cancel-btn"
                onClick={closeDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
