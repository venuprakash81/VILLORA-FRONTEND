import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useParams, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { getCustomerEmail, customerOrders, trackOrder } from "../services/api";
import "./CustomerTracking.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

const API = "https://villora-backend.onrender.com/api";

export default function CustomerTracking() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [error, setError] = useState("");
  const email = getCustomerEmail();

  const load = useCallback(async () => {
    try {
      const selected = location.state?.order || null;
      const customer = JSON.parse(localStorage.getItem("customer") || "{}");
      const customerId = customer.id || customer.customerId;
      const orderId = id || selected?.id;

      let customerOrder = selected || null;
      if (orderId && customerId) {
        const response = await axios.get(`${API}/orders/${orderId}/customer/${customerId}`);
        customerOrder = response.data;
      }

      const orderCode = customerOrder?.orderCode || customerOrder?.order_code;
      if (email && orderCode) {
        const shopResponse = await customerOrders(email);
        const shopRows = Array.isArray(shopResponse.data) ? shopResponse.data : [];
        const matchingShopOrder =
          shopRows.find(row => row.orderCode === orderCode && row.latitude != null && row.longitude != null) ||
          shopRows.find(row => row.orderCode === orderCode);
        if (matchingShopOrder) {
          const trackingResponse = await trackOrder(matchingShopOrder.id, email);
          setOrder({
            ...customerOrder,
            latitude: trackingResponse.data?.latitude,
            longitude: trackingResponse.data?.longitude,
            deliveryStatus: trackingResponse.data?.status
          });
        } else {
          setOrder(customerOrder);
        }
        setError("");
        return;
      }

      if (id && email) {
        const response = await trackOrder(id, email);
        setOrder(response.data);
        setError("");
        return;
      }

      if (selected) { setOrder(selected); setError(""); return; }
      setError("Order details are unavailable. Open Track from My Orders.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load tracking details.");
    }
  }, [id, email, location.state]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [load]);

  const hasLocation = order?.latitude != null && order?.longitude != null;
  const position = hasLocation ? [Number(order.latitude), Number(order.longitude)] : [17.385, 78.4867];
  const items = Array.isArray(order?.items) ? order.items : [];

  return (
    <section className="customer-tracking-page">
      <div className="page-heading">
        <div><p className="eyebrow">LIVE ORDER STATUS</p><h1>Track your order</h1><p>Order status refreshes automatically every ten seconds.</p></div>
        <Link className="btn secondary" to="/customer/orders">Back to orders</Link>
      </div>
      {error && <div className="alert error">{error}</div>}
      {order && (
        <div className="tracking-summary">
          <div><small>ORDER</small><b>#{order.orderCode || order.id}</b></div>
          <div><small>PRODUCTS</small><b>{items.length ? items.map(item => item.productName).join(", ") : (order.productName || "Order items")}</b></div>
          <div><small>STATUS</small><span className={`status status-${String(order.status || "new").toLowerCase()}`}>{String(order.status || "NEW").replaceAll("_", " ")}</span></div>
          <div><small>PAYMENT</small><b>{order.paymentStatus || "PENDING"}</b></div>
        </div>
      )}
      <div className="map-panel">
        {hasLocation ? (
          <MapContainer center={position} zoom={15} scrollWheelZoom style={{ height: "420px", width: "100%" }}>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={position}><Popup>Latest available delivery location</Popup></Marker>
          </MapContainer>
        ) : (
          <div className="map-empty"><span>📍</span><h3>Delivery location not available yet</h3><p>Your order status is shown above. A live map appears when the delivery service sends location coordinates.</p></div>
        )}
      </div>
    </section>
  );
}
