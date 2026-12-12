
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
  onPayoutChange
}) {
  if (!payment) return null;

  return (
    <article className="payment-card">

      <div className="payment-card-head">
        <div>
          <b>Order #{payment.orderCode || payment.id}</b>
          <small>
            Payment #{payment.id}
            {" · "}
            {payment.createdAt
              ? new Date(payment.createdAt).toLocaleString("en-IN")
              : ""}
          </small>
        </div>

        <span
          className={`payment-status status-${String(
            payment.status || "pending"
          ).toLowerCase()}`}
        >
          {pretty(payment.status)}
        </span>
      </div>

      <div className="payment-info">

        <div>
          <small>Customer</small>
          <b>{payment.customerName || "Customer"}</b>
          <span>{payment.customerEmail || "-"}</span>
        </div>

        <div>
          <small>Shop / Owner</small>
          <b>{payment.ownerName || "Shop Owner"}</b>
          <span>
            {payment.ownerEmail || payment.ownerUpiId || "-"}
          </span>
        </div>

        <div>
          <small>Order Amount</small>
          <b>{money(payment.orderAmount)}</b>
        </div>

        <div>
          <small>Admin Commission · 10%</small>
          <b>{money(payment.adminCommission)}</b>
        </div>

        <div>
          <small>Owner Share · 90%</small>
          <b>{money(payment.ownerAmount)}</b>
        </div>

        <div>
          <small>Customer UPI Reference</small>
          <b>{payment.customerTransactionId || "Not submitted"}</b>
        </div>

        <div>
          <small>Customer Payment</small>
          <b>{pretty(payment.paymentStatus)}</b>
        </div>

        <div>
          <small>Owner Payout</small>
          <b>{pretty(payment.splitStatus)}</b>
        </div>

        {payment.ownerPayoutTransactionId && (
          <div>
            <small>Owner Payout Reference</small>
            <b>{payment.ownerPayoutTransactionId}</b>
          </div>
        )}

      </div>

      <div className="payment-actions">

        {/* ADMIN: VERIFY CUSTOMER PAYMENT */}
        {role === "admin" &&
          payment.status === "WAITING_ADMIN_VERIFICATION" &&
          onVerify && (
            <button
              type="button"
              className="btn green"
              onClick={() => onVerify(payment.id)}
            >
              Verify & Confirm Order
            </button>
          )}

        {/* OWNER: MARK ORDER DELIVERED */}
        {role === "owner" &&
          payment.status === "ORDER_CONFIRMED" &&
          onDelivered && (
            <button
              type="button"
              className="btn green"
              onClick={() => onDelivered(payment.id)}
            >
              Mark Order Delivered
            </button>
          )}

        {/* CUSTOMER: CONFIRM ORDER RECEIVED */}
        {role === "customer" &&
          payment.status === "OWNER_DELIVERED" &&
          onReceived && (
            <button
              type="button"
              className="btn green"
              onClick={() => onReceived(payment.id)}
            >
              Order Received
            </button>
          )}

        {/* ADMIN: RECORD OWNER PAYOUT */}
        {role === "admin" &&
          payment.status === "CUSTOMER_RECEIVED" &&
          onPayout && (
            <div className="payout-row">
              <input
                type="text"
                value={payoutValue || ""}
                onChange={(event) =>
                  onPayoutChange?.(
                    payment.id,
                    event.target.value
                  )
                }
                placeholder="Owner payout transaction reference"
              />

              <button
                type="button"
                className="btn green"
                onClick={() => onPayout(payment.id)}
              >
                Mark Owner Paid
              </button>
            </div>
          )}

        {/* OWNER: CONFIRM MONEY RECEIVED */}
        {role === "owner" &&
          payment.status === "OWNER_PAID" &&
          onMoneyReceived && (
            <button
              type="button"
              className="btn green"
              onClick={() => onMoneyReceived(payment.id)}
            >
              Money Received
            </button>
          )}

        {role === "owner" &&
          payment.status === "OWNER_MONEY_RECEIVED" && (
            <span className="payment-confirmed-label">
              Money Receipt Confirmed
            </span>
          )}

        {role === "customer" &&
          payment.status === "CUSTOMER_RECEIVED" && (
            <span className="payment-confirmed-label">
              Order Receipt Confirmed
            </span>
          )}

      </div>
    </article>
  );
}
