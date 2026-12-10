import React from "react";
const money=n=>`₹${Number(n||0).toFixed(2)}`;
const pretty=s=>(s||"").replaceAll("_"," ");
export default function PaymentCard({payment,role,onVerify,onDelivered,onReceived,onPayout,payoutValue,onPayoutChange}){
 return <article className="payment-card">
  <div className="payment-card-head"><div><b>Order #{payment.orderCode}</b><small>Payment #{payment.id} · {payment.createdAt?new Date(payment.createdAt).toLocaleString():""}</small></div><span className={`payment-status status-${String(payment.status||"").toLowerCase()}`}>{pretty(payment.status)}</span></div>
  <div className="payment-info">
   <div><small>Customer</small><b>{payment.customerName}</b><span>{payment.customerEmail}</span></div>
   <div><small>Shop / Owner</small><b>{payment.ownerName}</b><span>{payment.ownerUpiId}</span></div>
   <div><small>Order amount</small><b>{money(payment.orderAmount)}</b></div>
   <div><small>Admin commission · 10%</small><b>{money(payment.adminCommission)}</b></div>
   <div><small>Owner share · 90%</small><b>{money(payment.ownerAmount)}</b></div>
   <div><small>Customer UPI reference</small><b>{payment.customerTransactionId}</b></div>
   {payment.ownerPayoutTransactionId&&<div><small>Owner payout reference</small><b>{payment.ownerPayoutTransactionId}</b></div>}
  </div>
  <div className="payment-actions">
   {role==="admin"&&payment.status==="WAITING_ADMIN_VERIFICATION"&&<button className="btn green" onClick={()=>onVerify(payment.id)}>Verify & confirm order</button>}
   {role==="owner"&&payment.status==="ORDER_CONFIRMED"&&<button className="btn green" onClick={()=>onDelivered(payment.id)}>Mark order delivered</button>}
   {role==="customer"&&payment.status==="OWNER_DELIVERED"&&<button className="btn green" onClick={()=>onReceived(payment.id)}>Order received</button>}
   {role==="admin"&&payment.status==="CUSTOMER_RECEIVED"&&<div className="payout-row"><input value={payoutValue||""} onChange={e=>onPayoutChange(payment.id,e.target.value)} placeholder="Owner payout transaction reference"/><button className="btn green" onClick={()=>onPayout(payment.id)}>Mark owner paid</button></div>}
  </div>
 </article>
}