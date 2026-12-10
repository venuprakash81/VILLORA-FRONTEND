
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Truck,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  Clock,
  CheckCircle,
  Navigation,
  AlertCircle,
  Store,
  UserRound,
  Phone,
  CalendarDays,
  LoaderCircle
} from "lucide-react";

import {
  getOwnerEmail,
  ownerOrders,
  startDelivery,
  updateLocation,
  markDelivered
} from "../services/api";

import "./OwnerDelivery.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const normalizeStatus = (status) =>
  String(status || "").toUpperCase().replaceAll(" ", "_");

const getOrderId = (order) =>
  order.id || order.orderId || order._id;

const OwnerDelivery = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const ownerEmail = getOwnerEmail();

  const loadOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await ownerOrders(ownerEmail);

      const data = response?.data;

      const records = Array.isArray(data)
        ? data
        : data?.orders || data?.data || [];

      const deliveryOrders = records.filter((order) => {
        const status = normalizeStatus(order.status);

        return [
          "ACCEPTED",
          "DELIVERING",
          "OUT_FOR_DELIVERY"
        ].includes(status);
      });

      setOrders(deliveryOrders);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load delivery orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ownerEmail]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStartDelivery = async (order) => {
    const id = getOrderId(order);

    if (!id) {
      setError("Order ID is missing.");
      return;
    }

    try {
      setProcessingId(id);
      setError("");
      setSuccess("");

      await startDelivery(id);

      setSuccess("Delivery started successfully.");
      await loadOrders(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to start delivery."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleLocationUpdate = async (order) => {
    const id = getOrderId(order);

    if (!id) {
      setError("Order ID is missing.");
      return;
    }

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    try {
      setProcessingId(id);
      setError("");
      setSuccess("");

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            await updateLocation(id, {
              latitude,
              longitude
            });

            setSuccess("Live delivery location updated successfully.");
            await loadOrders(true);
          } catch (err) {
            setError(
              err.response?.data?.message ||
              "Unable to update delivery location."
            );
          } finally {
            setProcessingId(null);
          }
        },
        (geoError) => {
          setError(
            geoError.code === 1
              ? "Location permission denied. Please allow location access."
              : "Unable to retrieve your current location."
          );
          setProcessingId(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    } catch (err) {
      setError("Unable to access location.");
      setProcessingId(null);
    }
  };

  const handleMarkDelivered = async (order) => {
    const id = getOrderId(order);

    if (!id) {
      setError("Order ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure this order has been delivered successfully?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);
      setError("");
      setSuccess("");

      await markDelivered(id);

      setSuccess("Order marked as delivered successfully.");
      await loadOrders(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to mark this order as delivered."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = normalizeStatus(order.status);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACCEPTED" && status === "ACCEPTED") ||
        (
          filter === "DELIVERING" &&
          ["DELIVERING", "OUT_FOR_DELIVERY"].includes(status)
        );

      const searchText = [
        getOrderId(order),
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.deliveryAddress
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        searchText.includes(search.toLowerCase())
      );
    });
  }, [orders, filter, search]);

  const acceptedCount = orders.filter(
    (order) => normalizeStatus(order.status) === "ACCEPTED"
  ).length;

  const deliveringCount = orders.filter((order) =>
    ["DELIVERING", "OUT_FOR_DELIVERY"].includes(
      normalizeStatus(order.status)
    )
  ).length;

  const renderStatus = (status) => {
    const normalized = normalizeStatus(status);

    if (normalized === "ACCEPTED") {
      return (
        <span className="delivery-status accepted">
          <Clock size={14} />
          Ready for Delivery
        </span>
      );
    }

    return (
      <span className="delivery-status delivering">
        <Truck size={14} />
        Out for Delivery
      </span>
    );
  };

  return (
    <div className="vilora-delivery-page">

      <div className="delivery-header">
        <div>
          <span className="delivery-eyebrow">
            OWNER MANAGEMENT
          </span>

          <h1>Delivery Management</h1>

          <p>
            Manage your accepted orders and track delivery progress.
          </p>
        </div>

        <button
          className="delivery-refresh-btn"
          onClick={() => loadOrders(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="delivery-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="delivery-alert success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="delivery-stats">

        <div className="delivery-stat-card">
          <div className="delivery-stat-icon purple">
            <PackageCheck size={23} />
          </div>

          <div>
            <span>Total Active Orders</span>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="delivery-stat-card">
          <div className="delivery-stat-icon orange">
            <Clock size={23} />
          </div>

          <div>
            <span>Ready for Delivery</span>
            <h2>{acceptedCount}</h2>
          </div>
        </div>

        <div className="delivery-stat-card">
          <div className="delivery-stat-icon green">
            <Truck size={23} />
          </div>

          <div>
            <span>Out for Delivery</span>
            <h2>{deliveringCount}</h2>
          </div>
        </div>

      </div>

      <div className="delivery-toolbar">

        <div className="delivery-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search order, customer or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="delivery-filters">
          {[
            { label: "All Orders", value: "ALL" },
            { label: "Ready", value: "ACCEPTED" },
            { label: "Delivering", value: "DELIVERING" }
          ].map((item) => (
            <button
              key={item.value}
              className={filter === item.value ? "active" : ""}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

      </div>

      {loading ? (
        <div className="delivery-loading">
          <LoaderCircle className="spinning" size={34} />
          <p>Loading delivery orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="delivery-empty">
          <div className="delivery-empty-icon">
            <Truck size={35} />
          </div>

          <h3>No Delivery Orders Found</h3>

          <p>
            Accepted orders will appear here when they are ready for delivery.
          </p>
        </div>
      ) : (
        <div className="delivery-grid">

          {filteredOrders.map((order) => {
            const id = getOrderId(order);
            const status = normalizeStatus(order.status);

            const isAccepted = status === "ACCEPTED";
            const isDelivering = [
              "DELIVERING",
              "OUT_FOR_DELIVERY"
            ].includes(status);

            const busy = processingId === id;

            return (
              <article className="delivery-card" key={id}>

                <div className="delivery-card-top">
                  <div className="delivery-order-icon">
                    <PackageCheck size={23} />
                  </div>

                  <div className="delivery-order-info">
                    <span>ORDER ID</span>
                    <h3>#{id}</h3>
                  </div>

                  {renderStatus(order.status)}
                </div>

                <div className="delivery-divider" />

                <div className="delivery-customer">

                  <div className="delivery-section-heading">
                    <UserRound size={17} />
                    Customer Details
                  </div>

                  <div className="delivery-detail">
                    <UserRound size={16} />
                    <span>
                      {order.customerName || "Customer"}
                    </span>
                  </div>

                  {order.customerEmail && (
                    <div className="delivery-detail">
                      <span className="delivery-detail-text">
                        {order.customerEmail}
                      </span>
                    </div>
                  )}

                  {order.customerPhone && (
                    <div className="delivery-detail">
                      <Phone size={16} />
                      <span>{order.customerPhone}</span>
                    </div>
                  )}

                </div>

                <div className="delivery-divider" />

                <div className="delivery-address">

                  <div className="delivery-section-heading">
                    <MapPin size={17} />
                    Delivery Address
                  </div>

                  <p>
                    {order.deliveryAddress ||
                      order.address ||
                      "Address not available"}
                  </p>

                  {order.latitude != null &&
                    order.longitude != null && (
                      <span className="delivery-coordinates">
                        {order.latitude}, {order.longitude}
                      </span>
                    )}

                </div>

                <div className="delivery-divider" />

                <div className="delivery-order-footer">

                  <div>
                    <span>ORDER AMOUNT</span>
                    <h3>
                      {money(
                        order.totalAmount ??
                        order.totalPrice ??
                        order.amount
                      )}
                    </h3>
                  </div>

                  {order.createdAt && (
                    <div className="delivery-date">
                      <CalendarDays size={15} />
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-IN"
                      )}
                    </div>
                  )}

                </div>

                <div className="delivery-actions">

                  {isAccepted && (
                    <button
                      className="delivery-action-btn start"
                      onClick={() => handleStartDelivery(order)}
                      disabled={busy || processingId !== null}
                    >
                      {busy ? (
                        <LoaderCircle size={17} className="spinning" />
                      ) : (
                        <Truck size={17} />
                      )}

                      Start Delivery
                    </button>
                  )}

                  {isDelivering && (
                    <>
                      <button
                        className="delivery-action-btn location"
                        onClick={() => handleLocationUpdate(order)}
                        disabled={busy || processingId !== null}
                      >
                        {busy ? (
                          <LoaderCircle size={17} className="spinning" />
                        ) : (
                          <Navigation size={17} />
                        )}

                        Update Location
                      </button>

                      <button
                        className="delivery-action-btn complete"
                        onClick={() => handleMarkDelivered(order)}
                        disabled={busy || processingId !== null}
                      >
                        {busy ? (
                          <LoaderCircle size={17} className="spinning" />
                        ) : (
                          <CheckCircle size={17} />
                        )}

                        Mark Delivered
                      </button>
                    </>
                  )}

                </div>

              </article>
            );
          })}

        </div>
      )}

    </div>
  );
};

export default OwnerDelivery;
