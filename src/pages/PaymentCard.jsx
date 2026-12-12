
import React from "react";

const money = (value) =>
  `₹${Number(value || 0).toFixed(2)}`;

const pretty = (value) =>
  String(value || "PENDING").replaceAll("_", " ");

export default function PaymentCard({
  payment,
  role,
  onVerify,
  onDelivered,
  onReceived,
  onPayout,
  onMoneyReceived,
  payoutValue,
  onPayoutChange,
  actionDisabled = false
}) {
  const receiptConfirmed = [
    "CUSTOMER_RECEIVED",
    "OWNER_PAID",
    "OWNER_MONEY_RECEIVED"
  ].includes(payment.status);

  return (
    <article className="payment-card">

      <div className="payment-card-head">
        <div>
          <b>Order #{payment.orderCode}</b>

          <small>
            Payment #{payment.id}
            {payment.createdAt
              ? ` · ${new Date(payment.createdAt).toLocaleString("en-IN")}`
              : ""}
          </small>
        </div>

        <span
          className={`payment-status status-${String(
            payment.status || ""
          ).toLowerCase()}`}
        >
          {pretty(payment.status)}
        </span>
      </div>

      <div className="payment-info">

        <div>
          <small>Customer</small>
          <b>{payment.customerName || "Customer"}</b>
          <span>{payment.customerEmail}</span>
        </div>

        <div>
          <small>Shop / Owner</small>
          <b>{payment.ownerName || "Shop owner"}</b>
          <span>
            {payment.ownerEmail || payment.ownerUpiId}
          </span>
        </div>

        <div>
          <small>Order amount</small>
          <b>{money(payment.orderAmount)}</b>
        </div>

        <div>
          <small>Admin commission · 10%</small>
          <b>{money(payment.adminCommission)}</b>
        </div>

        <div>
          <small>Owner share · 90%</small>
          <b>{money(payment.ownerAmount)}</b>
        </div>

        <div>
          <small>Customer UPI reference</small>
          <b>{payment.customerTransactionId || "—"}</b>
        </div>

        <div>
          <small>Customer payment</small>
          <b>{pretty(payment.paymentStatus)}</b>
        </div>

        <div>
          <small>Owner payout</small>
          <b>{pretty(payment.splitStatus)}</b>
        </div>

        {payment.ownerPayoutTransactionId && (
          <div>
            <small>Owner payout reference</small>
            <b>{payment.ownerPayoutTransactionId}</b>
          </div>
        )}

      </div>

      <div className="payment-actions">

        {/* ADMIN VERIFY CUSTOMER PAYMENT */}
        {role === "admin" &&
          payment.status === "WAITING_ADMIN_VERIFICATION" && (
            <button
              type="button"
              className="btn green"
              disabled={actionDisabled}
              onClick={() => onVerify?.(payment.id)}
            >
              Verify & Confirm Order
            </button>
          )}

        {/* OWNER MARKS DELIVERY */}
        {role === "owner" &&
          payment.status === "ORDER_CONFIRMED" && (
            <button
              type="button"
              className="btn green"
              disabled={actionDisabled}
              onClick={() => onDelivered?.(payment.id)}
            >
              Mark Order Delivered
            </button>
          )}

        {/* CUSTOMER CONFIRMS RECEIPT */}
        {role === "customer" &&
          payment.status === "OWNER_DELIVERED" && (
            <button
              type="button"
              className="btn green"
              disabled={actionDisabled}
              onClick={() => onReceived?.(payment.id)}
            >
              {actionDisabled ? "Sending..." : "Order Received"}
            </button>
          )}

        {/* ADMIN RECORDS OWNER PAYOUT */}
        {role === "admin" &&
          payment.status === "CUSTOMER_RECEIVED" && (
            <div className="payout-row">

              <input
                value={payoutValue || ""}
                onChange={(event) =>
                  onPayoutChange?.(
                    payment.id,
                    event.target.value
                  )
                }
                placeholder="Owner payout transaction reference"
                aria-label="Owner payout transaction reference"
              />

              <button
                type="button"
                className="btn green"
                disabled={actionDisabled}
                onClick={() => onPayout?.(payment.id)}
              >
                Mark Owner Paid
              </button>

            </div>
          )}

        {/* OWNER CONFIRMS MONEY RECEIVED */}
        {role === "owner" &&
          payment.status === "OWNER_PAID" && (
            <button
              type="button"
              className="btn green"
              disabled={actionDisabled}
              onClick={() => onMoneyReceived?.(payment.id)}
            >
              Money Received
            </button>
          )}

        {role === "owner" &&
          payment.status === "OWNER_MONEY_RECEIVED" && (
            <span className="payment-confirmed-label">
              Money receipt confirmed
            </span>
          )}

        {role === "customer" && receiptConfirmed && (
          <span className="payment-confirmed-label">
            Order receipt confirmed
          </span>
        )}

      </div>
    </article>
  );
}
