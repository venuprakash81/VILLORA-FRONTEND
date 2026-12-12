
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Wallet,
  RefreshCw,
  ShieldCheck,
  Store,
  Copy,
  QrCode,
  Clock,
  CheckCircle,
  XCircle,
  PackageCheck
} from "lucide-react";

import {
  getSettings,
  getOwnerProfile,
  createPayment,
  getCustomerPayments,
  getCustomerEmail,
  confirmReceived,
  errorMessage
} from "../services/paymentApi";

import "./CustomerPayment.css";

const ADDITIONAL_CHARGE_PERCENT = 10;

const SERVER = "https://villora-backend.onrender.com";

const readStoredObject = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};

const normalizeEmail = (email) =>
  String(email || "").trim().toLowerCase();

const money = (amount) =>
  Number(amount || 0).toFixed(2);

const roundMoney = (amount) =>
  Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

const getAdditionalCharge = (baseAmount) =>
  roundMoney(
    Number(baseAmount || 0) *
    ADDITIONAL_CHARGE_PERCENT / 100
  );

const getFinalAmount = (baseAmount) =>
  roundMoney(
    Number(baseAmount || 0) +
    getAdditionalCharge(baseAmount)
  );

const getStatus = (payment) =>
  String(
    payment.paymentStatus ||
    payment.status ||
    "PENDING"
  ).toUpperCase();

const buildOwnerGroups = (items, fallbackAmount) => {
  const source = Array.isArray(items) ? items : [];

  if (!source.length) {
    const baseAmount = roundMoney(fallbackAmount);

    if (baseAmount <= 0) return [];

    return [{
      key: "manual-owner",
      ownerName: "",
      ownerEmail: "",
      ownerUpiId: "",
      baseAmount,
      additionalCharge: getAdditionalCharge(baseAmount),
      amount: getFinalAmount(baseAmount)
    }];
  }

  const groups = new Map();

  source.forEach((item) => {
    const ownerEmail = normalizeEmail(
      item.ownerEmail || item.email || ""
    );

    const key = String(
      ownerEmail ||
      item.ownerId ||
      item.shopName ||
      item.ownerName ||
      "unknown-owner"
    );

    const existing = groups.get(key) || {
      key,
      ownerName: item.ownerName || item.shopName || "",
      ownerEmail,
      ownerUpiId: "",
      baseAmount: 0
    };

    const price = Number(item.price || 0);
    const quantity = Number(item.quantity || 0);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(quantity) ||
      price < 0 ||
      quantity <= 0
    ) {
      return;
    }

    existing.baseAmount += price * quantity;

    groups.set(key, existing);
  });

  return Array.from(groups.values()).map((group) => {
    const baseAmount = roundMoney(group.baseAmount);

    const additionalCharge =
      getAdditionalCharge(baseAmount);

    return {
      ...group,
      baseAmount,
      additionalCharge,
      amount: roundMoney(baseAmount + additionalCharge)
    };
  });
};

const generateAdminQR = (upiId, payeeName, amount) => {
  if (!upiId || Number(amount) <= 0) return "";

  const upiLink = new URL("upi://pay");

  upiLink.searchParams.set("pa", upiId);
  upiLink.searchParams.set("pn", payeeName || "VILORA Admin");
  upiLink.searchParams.set("am", money(amount));
  upiLink.searchParams.set("cu", "INR");
  upiLink.searchParams.set("tn", "VILORA Customer Order Payment");

  return (
    "https://quickchart.io/qr?size=350&margin=2&text=" +
    encodeURIComponent(upiLink.toString())
  );
};

const getImageUrl = (url) => {
  if (!url) return "";

  const value = String(url).trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  return `${SERVER}${value.startsWith("/") ? "" : "/"}${value}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleString("en-IN");
};

const getStatusIcon = (status) => {
  switch (status) {
    case "PAID":
    case "APPROVED":
    case "COMPLETED":
      return <CheckCircle size={15} />;

    case "REJECTED":
    case "FAILED":
      return <XCircle size={15} />;

    case "RECEIVED":
      return <PackageCheck size={15} />;

    default:
      return <Clock size={15} />;
  }
};

export default function CustomerPayment() {
  const [settings, setSettings] = useState({
    adminUpiId: "",
    adminQrImage: "",
    payeeName: "VILORA Admin"
  });

  const [settingsLoading, setSettingsLoading] = useState(true);

  const [email, setEmail] = useState(
    normalizeEmail(getCustomerEmail())
  );

  const [rows, setRows] = useState([]);
  const [ownerGroups, setOwnerGroups] = useState([]);

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [form, setForm] = useState({
    orderCode: "",
    customerName: "",
    customerEmail: normalizeEmail(getCustomerEmail()),
    customerTransactionId: ""
  });

  // Original subtotal
  const baseTotal = useMemo(() => {
    return roundMoney(
      ownerGroups.reduce(
        (sum, group) =>
          sum + Number(group.baseAmount || 0),
        0
      )
    );
  }, [ownerGroups]);

  // Additional 10% charge
  const additionalCharge = useMemo(() => {
    return roundMoney(
      ownerGroups.reduce(
        (sum, group) =>
          sum + Number(group.additionalCharge || 0),
        0
      )
    );
  }, [ownerGroups]);

  // Final customer amount
  const totalAmount = useMemo(() => {
    return roundMoney(baseTotal + additionalCharge);
  }, [baseTotal, additionalCharge]);

  // Admin QR uses final amount
  const generatedAdminQR = useMemo(() => {
    return generateAdminQR(
      settings.adminUpiId,
      settings.payeeName,
      totalAmount
    );
  }, [
    settings.adminUpiId,
    settings.payeeName,
    totalAmount
  ]);

  const adminQR =
    generatedAdminQR ||
    getImageUrl(settings.adminQrImage);

  const loadAdminSettings = useCallback(async () => {
    try {
      setSettingsLoading(true);

      const response = await getSettings();
      const data = response.data || {};

      setSettings({
        adminUpiId: data.adminUpiId || "",
        adminQrImage: data.adminQrImage || "",
        payeeName: data.payeeName || "VILORA Admin"
      });
    } catch (error) {
      setMessage(
        "Unable to load Admin UPI settings: " +
        errorMessage(error)
      );
    } finally {
      setSettingsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async (customerEmail) => {
    const normalizedEmail = normalizeEmail(customerEmail);

    if (!normalizedEmail) {
      setRows([]);
      return;
    }

    try {
      setHistoryLoading(true);

      const response = await getCustomerPayments(normalizedEmail);

      setRows(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    await Promise.all([
      loadAdminSettings(),
      loadHistory(email)
    ]);
  }, [loadAdminSettings, loadHistory, email]);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      const checkout = readStoredObject("viloraCheckout") || {};
      const customer = readStoredObject("customer") || {};

      const items = Array.isArray(checkout.items)
        ? checkout.items
        : [];

      const generatedCode = checkout.orderCode || "";

      const customerEmail = normalizeEmail(
        checkout.email ||
        checkout.customerEmail ||
        customer.email ||
        customer.customerEmail ||
        getCustomerEmail() ||
        ""
      );

      if (!generatedCode) {
        setMessage(
          "Order code is missing. Please place your order again from Checkout."
        );
        setSettingsLoading(false);
        return;
      }

      setForm({
        orderCode: generatedCode,
        customerName:
          checkout.customerName ||
          customer.fullName ||
          customer.customerName ||
          customer.name ||
          "",
        customerEmail,
        customerTransactionId: ""
      });

      setEmail(customerEmail);

      localStorage.setItem(
        "viloraCheckout",
        JSON.stringify({
          ...checkout,
          orderCode: generatedCode,
          email: customerEmail
        })
      );

      const fallbackAmount =
        checkout.baseSubtotal ??
        checkout.subtotal ??
        checkout.baseAmount ??
        checkout.orderSubtotal ??
        0;

      const groups = buildOwnerGroups(items, fallbackAmount);

      const enrichedGroups = await Promise.all(
        groups.map(async (group) => {
          if (!group.ownerEmail) return group;

          try {
            const response = await getOwnerProfile(group.ownerEmail);

            const data = response.data || {};
            const owner = data.owner || data;

            return {
              ...group,
              ownerName:
                owner.ownerName ||
                owner.fullName ||
                owner.shopName ||
                group.ownerName,
              ownerUpiId: owner.upiId || ""
            };
          } catch (error) {
            console.warn(
              "Unable to load owner profile:",
              error
            );

            return group;
          }
        })
      );

      if (!active) return;

      setOwnerGroups(enrichedGroups);

      try {
        const response = await getSettings();

        if (!active) return;

        const data = response.data || {};

        setSettings({
          adminUpiId: data.adminUpiId || "",
          adminQrImage: data.adminQrImage || "",
          payeeName: data.payeeName || "VILORA Admin"
        });
      } catch (error) {
        if (active) setMessage(errorMessage(error));
      } finally {
        if (active) setSettingsLoading(false);
      }

      if (customerEmail) {
        try {
          const response = await getCustomerPayments(customerEmail);

          if (active) {
            setRows(
              Array.isArray(response.data)
                ? response.data
                : []
            );
          }
        } catch (error) {
          if (active) setMessage(errorMessage(error));
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    if (name === "customerEmail") {
      setEmail(normalizeEmail(value));
    }
  };

  const copyUPI = async () => {
    if (!settings.adminUpiId) {
      setMessage("Admin UPI ID is not available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(settings.adminUpiId);
      setMessage("Admin UPI ID copied successfully.");
    } catch {
      setMessage("Unable to copy UPI ID.");
    }
  };

  // Submit payment
  const submit = async (event) => {
    event.preventDefault();
    setMessage("");

    const customerEmail = normalizeEmail(form.customerEmail);

    if (!form.orderCode.trim()) {
      setMessage("Order code is missing.");
      return;
    }

    if (!form.customerName.trim()) {
      setMessage("Enter customer name.");
      return;
    }

    if (
      !customerEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
    ) {
      setMessage("Enter a valid customer email.");
      return;
    }

    if (!settings.adminUpiId.trim()) {
      setMessage("Admin UPI ID is not configured.");
      return;
    }

    if (!Number.isFinite(totalAmount) || totalAmount < 1) {
      setMessage("Invalid order amount.");
      return;
    }

    if (!form.customerTransactionId.trim()) {
      setMessage("Enter your UPI transaction reference.");
      return;
    }

    if (ownerGroups.length === 0) {
      setMessage("No shop items were found for this order.");
      return;
    }

    const missingOwner = ownerGroups.find(
      (group) =>
        !String(group.ownerName || "").trim() ||
        !String(group.ownerUpiId || "").trim() ||
        !group.ownerEmail ||
        Number(group.baseAmount) < 1
    );

    if (missingOwner) {
      setMessage(
        "Owner profile is missing a registered email, name, or UPI ID. Please contact the shop owner."
      );
      return;
    }

    setBusy(true);

    try {
      for (const group of ownerGroups) {
        const paymentData = {
          orderCode: form.orderCode.trim(),
          customerName: form.customerName.trim(),
          customerEmail,

          ownerName: group.ownerName.trim(),
          ownerEmail: normalizeEmail(group.ownerEmail),
          ownerUpiId: group.ownerUpiId.trim(),

          // IMPORTANT:
          // Send original amount to backend.
          // Backend calculates additional 10%.
          orderAmount: Number(group.baseAmount.toFixed(2)),

          customerTransactionId:
            form.customerTransactionId.trim()
        };

        await createPayment(paymentData);
      }

      setMessage(
        "Payment reference submitted. Customer payable amount: ₹" +
        money(totalAmount) +
        ". Waiting for Admin verification."
      );

      setForm((previous) => ({
        ...previous,
        customerTransactionId: ""
      }));

      await loadHistory(customerEmail);

    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  // Confirm delivery received
  const received = async (id) => {
    const customerEmail = normalizeEmail(email);

    if (!customerEmail) {
      setMessage("Customer email is missing.");
      return;
    }

    try {
      await confirmReceived(id, customerEmail);

      setMessage("Order receipt confirmed.");

      await loadHistory(customerEmail);
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  return (
    <section className="customer-payment-page">

      <div className="pay-page-heading">
        <div>
          <span className="pay-eyebrow">
            CUSTOMER CHECKOUT
          </span>

          <h1>Make a Payment</h1>

          <p>Pay using VILORA Admin UPI.</p>
        </div>

        <Wallet size={38} />
      </div>

      {message && (
        <div className="pay-alert">
          {message}
        </div>
      )}

      <div className="customer-payment-grid">

        <form className="pay-panel" onSubmit={submit}>

          <h2>Order Payment Details</h2>

          <div className="pay-form-grid">

            <label>
              Order Code

              <input
                name="orderCode"
                value={form.orderCode}
                onChange={change}
                required
              />
            </label>

            <label>
              Customer Name

              <input
                name="customerName"
                value={form.customerName}
                onChange={change}
                required
              />
            </label>

            <label>
              Customer Email

              <input
                type="email"
                name="customerEmail"
                value={form.customerEmail}
                onChange={change}
                required
              />
            </label>

            <label>
              Final Order Amount (₹)

              <input
                type="number"
                value={money(totalAmount)}
                readOnly
              />
            </label>

          </div>

          <div className="pay-price-summary">

            <h3>Payment Summary</h3>

            <div className="price-summary-row">
              <span>Original Order Amount</span>

              <strong>₹{money(baseTotal)}</strong>
            </div>

            <div className="price-summary-row additional-charge">
              <span>
                Additional Charge ({ADDITIONAL_CHARGE_PERCENT}%)
              </span>

              <strong>+ ₹{money(additionalCharge)}</strong>
            </div>

            <div className="pay-final-total">
              <span>Final Amount to Pay</span>

              <strong>₹{money(totalAmount)}</strong>
            </div>

          </div>

          <div className="pay-panel shop-breakdown">

            <h3>
              <Store size={17} />
              Shop Payment Breakdown
            </h3>

            {ownerGroups.length === 0 && (
              <p>No shop items found in checkout.</p>
            )}

            {ownerGroups.map((group) => (
              <div
                key={group.key}
                className="pay-owner-card"
              >

                <h4>
                  {group.ownerName || "Shop Owner"}
                </h4>

                <div className="pay-form-grid">

                  <label>
                    Shop / Owner Name

                    <input
                      value={group.ownerName}
                      readOnly
                    />
                  </label>

                  <label>
                    Registered Owner UPI ID

                    <input
                      value={group.ownerUpiId || ""}
                      readOnly
                      placeholder="Fetching owner UPI ID..."
                    />
                  </label>

                  <label>
                    Original Shop Amount (₹)

                    <input
                      value={money(group.baseAmount)}
                      readOnly
                    />
                  </label>

                  <label>
                    Additional Charge (10%)

                    <input
                      value={money(group.additionalCharge)}
                      readOnly
                    />
                  </label>

                  <label>
                    Final Shop Amount (₹)

                    <input
                      value={money(group.amount)}
                      readOnly
                    />
                  </label>

                </div>
              </div>
            ))}

          </div>

          <div className="admin-pay-destination">

            <div className="admin-upi-information">

              <small>PAY TO · VILORA ADMIN</small>

              <h3>
                {settings.payeeName || "VILORA Admin"}
              </h3>

              {settingsLoading ? (
                <p>Loading Admin UPI details...</p>
              ) : settings.adminUpiId ? (
                <>
                  <strong className="admin-upi-value">
                    {settings.adminUpiId}
                  </strong>

                  <button
                    type="button"
                    className="btn light"
                    onClick={copyUPI}
                  >
                    <Copy size={15} />
                    Copy UPI ID
                  </button>
                </>
              ) : (
                <p className="admin-upi-missing">
                  Admin UPI ID is not configured.
                </p>
              )}

            </div>

            <div className="customer-qr-container">

              <div className="qr-heading">
                <QrCode size={18} />
                <span>SCAN TO PAY</span>
              </div>

              {settingsLoading ? (
                <div className="admin-qr-placeholder">
                  Loading QR code...
                </div>
              ) : adminQR ? (
                <>
                  <img
                    className="customer-admin-qr"
                    src={adminQR}
                    alt="VILORA Admin UPI Payment QR"
                  />

                  <p className="qr-payment-amount">
                    Pay ₹{money(totalAmount)}
                  </p>
                </>
              ) : (
                <div className="admin-qr-placeholder">
                  Admin QR unavailable. Please configure Admin UPI ID.
                </div>
              )}

            </div>

          </div>

          <p className="pay-hint">
            Scan the Admin QR code using Google Pay,
            PhonePe, Paytm, or another UPI application.
            Check the payee and final amount before payment.
          </p>

          <label className="full-label">
            UPI Transaction ID / Reference

            <input
              name="customerTransactionId"
              value={form.customerTransactionId}
              onChange={change}
              placeholder="Enter UPI transaction reference"
              required
            />
          </label>

          <button
            type="submit"
            className="btn green full-width"
            disabled={
              busy ||
              settingsLoading ||
              !settings.adminUpiId ||
              ownerGroups.length === 0 ||
              totalAmount < 1
            }
          >
            {busy
              ? "Submitting..."
              : "Submit Payment Reference"}
          </button>

          <p className="security-note">
            <ShieldCheck size={15} />
            Never enter your UPI PIN or OTP on this website.
          </p>

        </form>

        <aside className="pay-panel payment-help">

          <h2>Payment Confirmation</h2>

          <ol>
            <li>Scan the Admin UPI QR code.</li>
            <li>
              Check the payee and pay the displayed final order amount.
            </li>
            <li>Enter your UPI transaction reference.</li>
            <li>Admin verifies the actual bank credit.</li>
            <li>Confirm receipt after delivery.</li>
          </ol>

          <button
            type="button"
            className="btn light"
            onClick={load}
          >
            <RefreshCw size={15} />
            Refresh Payment Details
          </button>

        </aside>

      </div>

      <div className="pay-list-heading">

        <div>
          <h2>My Payment History</h2>

          <p>
            All payment records for {email || "your email"}.
          </p>
        </div>

        <button
          type="button"
          className="btn light"
          onClick={() => loadHistory(email)}
          disabled={historyLoading}
        >
          <RefreshCw size={15} />

          {historyLoading ? "Loading..." : "Refresh"}
        </button>

      </div>

      <div className="payment-history-summary">

        <div>
          <span>Total Transactions</span>
          <strong>{rows.length}</strong>
        </div>

        <div>
          <span>Approved Payments</span>

          <strong>
            {rows.filter((p) =>
              ["PAID", "APPROVED", "COMPLETED"].includes(getStatus(p))
            ).length}
          </strong>
        </div>

        <div>
          <span>Pending Payments</span>

          <strong>
            {rows.filter(
              (p) => getStatus(p) === "PENDING"
            ).length}
          </strong>
        </div>

        <div>
          <span>Total Customer Payable</span>

          <strong>
            ₹{money(
              rows.reduce(
                (sum, p) =>
                  sum + Number(
                    p.customerPayableAmount ??
                    p.orderAmount ??
                    0
                  ),
                0
              )
            )}
          </strong>
        </div>

      </div>

      <div className="payment-history-table-wrapper">

        {historyLoading ? (
          <div className="pay-empty">
            Loading payment history...
          </div>
        ) : rows.length === 0 ? (
          <div className="pay-empty">
            No payment records found for this email.
          </div>
        ) : (

          <table className="payment-history-table">

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Order Code</th>
                <th>Shop Owner</th>
                <th>Owner Email</th>
                <th>Original Amount</th>
                <th>10% Charge</th>
                <th>Customer Pays</th>
                <th>UPI Transaction ID</th>
                <th>Payment Status</th>
                <th>Payment Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {rows.map((payment) => {

                const status = getStatus(payment);

                const receivedStatus = Boolean(
                  payment.received ||
                  payment.customerReceived ||
                  payment.deliveryConfirmed ||
                  payment.status === "CUSTOMER_RECEIVED"
                );

                const canConfirm =
                  [
                    "OWNER_DELIVERED",
                    "OWNER_PAID",
                    "OWNER_MONEY_RECEIVED"
                  ].includes(String(payment.status || "").toUpperCase()) &&
                  !receivedStatus;

                return (
                  <tr key={payment.id}>

                    <td>#{payment.id}</td>

                    <td>
                      {payment.orderCode || payment.orderId || "—"}
                    </td>

                    <td>
                      {payment.ownerName || "—"}
                    </td>

                    <td>
                      {payment.ownerEmail || "—"}
                    </td>

                    <td>
                      ₹{money(payment.orderAmount)}
                    </td>

                    <td>
                      ₹{money(payment.additionalCharge)}
                    </td>

                    <td className="payment-table-amount">
                      ₹{money(
                        payment.customerPayableAmount ??
                        payment.orderAmount
                      )}
                    </td>

                    <td>
                      {payment.customerTransactionId || "—"}
                    </td>

                    <td>
                      <span
                        className={`payment-status-badge ${status.toLowerCase()}`}
                      >
                        {getStatusIcon(status)}
                        {status}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        payment.createdAt ||
                        payment.paymentDate ||
                        payment.updatedAt
                      )}
                    </td>

                    <td>
                      {canConfirm ? (
                        <button
                          type="button"
                          className="confirm-received-btn"
                          onClick={() => received(payment.id)}
                        >
                          Confirm Received
                        </button>
                      ) : receivedStatus ? (
                        <span className="received-label">
                          <CheckCircle size={14} />
                          Confirmed
                        </span>
                      ) : (
                        <span className="waiting-label">
                          Waiting
                        </span>
                      )}
                    </td>

                  </tr>
                );

              })}

            </tbody>

          </table>

        )}

      </div>

    </section>
  );
}
