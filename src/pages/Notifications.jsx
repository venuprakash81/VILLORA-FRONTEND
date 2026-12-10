import React, { useCallback, useEffect, useState } from "react";
import { customerNotifications, getCustomerEmail } from "../services/api";
import "./Notifications.css";

export default function Notifications(){
  const [items,setItems]=useState([]);const [error,setError]=useState("");const [loading,setLoading]=useState(false);const email=getCustomerEmail();
  const load = useCallback(async () => {
    if (!email) { setError("Customer email not found."); return; }
    try { setLoading(true); const response = await customerNotifications(email); setItems(Array.isArray(response.data) ? response.data : []); setError(""); }
    catch (error) { setError(error.response?.data?.message || "Could not load notifications."); }
    finally { setLoading(false); }
  }, [email]);
  useEffect(() => { load(); }, [load]);
  return <section><div className="page-heading"><div><p className="eyebrow">UPDATES</p><h1>Notifications</h1><p>Updates from shops about your orders.</p></div><button className="btn secondary" onClick={load}>Refresh</button></div>
    {error&&<div className="alert error">{error}</div>}{loading&&<p className="muted">Loading notifications…</p>}
    {!loading&&items.length===0&&<div className="empty">No notifications yet.</div>}
    <div className="notification-list">{items.map((n,i)=><article className="notification" key={n.id||i}><span className="notification-dot"/><div><p>{n.message}</p><small>{n.createdAt?new Date(n.createdAt).toLocaleString():"Order update"}</small></div></article>)}</div>
  </section>;
}