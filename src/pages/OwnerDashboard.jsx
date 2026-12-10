
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  PackageCheck,
  Truck,
  Wallet,
  UserRound,
  PlusCircle,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Boxes,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  IndianRupee,
  Store,
  CalendarDays,
  AlertCircle
} from "lucide-react";

import { getOwnerEmail, ownerOrders } from "../services/api";
import "./OwnerDashboard.css";

const API = "http://localhost:8081/api";
const SERVER = "http://localhost:8081";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const getOwnerInfo = () => {
  try {
    const stored =
      localStorage.getItem("ownerInfo") ||
      sessionStorage.getItem("ownerInfo") ||
      localStorage.getItem("owner") ||
      sessionStorage.getItem("owner");

    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getOrderArray = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.content)) return data.content;

  return [];
};

const getProductArray = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.content)) return data.content;

  return [];
};

const getStatus = (order) =>
  String(order?.status || order?.orderStatus || "PLACED").toUpperCase();

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [owner, setOwner] = useState(getOwnerInfo);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [productError, setProductError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const ownerId = owner?.ownerId ?? owner?.id;
  const ownerName =
    owner?.ownerName || owner?.name || owner?.fullName || "Owner";
  const shopName = owner?.shopName || owner?.businessName || "My Shop";
  const ownerEmail = owner?.email || getOwnerEmail?.() || "";

  const profileImage = getImageUrl(
    owner?.profileImage ||
      owner?.photoUrl ||
      owner?.imageUrl ||
      owner?.photo
  );

  const loadDashboard = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setProductError("");
    setOrderError("");

    const currentOwner = getOwnerInfo();
    setOwner(currentOwner);

    const currentOwnerId =
      currentOwner?.ownerId ?? currentOwner?.id;

    const currentEmail =
      currentOwner?.email || getOwnerEmail?.() || "";

    if (!currentOwnerId) {
      setProductError("Owner ID not found. Please log in again.");
      setOrderError("Owner information is unavailable.");
      setProducts([]);
      setOrders([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    const productRequest = axios.get(
      `${API}/products/owner/${currentOwnerId}`
    );

    const orderRequest = currentEmail
      ? ownerOrders(currentEmail)
      : Promise.reject(new Error("Owner email not found."));

    const [productResult, orderResult] = await Promise.allSettled([
      productRequest,
      orderRequest
    ]);

    if (productResult.status === "fulfilled") {
      setProducts(getProductArray(productResult.value));
    } else {
      setProducts([]);
      setProductError(
        productResult.reason?.response?.data?.message ||
          productResult.reason?.message ||
          "Unable to load products."
      );
    }

    if (orderResult.status === "fulfilled") {
      setOrders(getOrderArray(orderResult.value));
    } else {
      setOrders([]);
      setOrderError(
        orderResult.reason?.response?.data?.message ||
          orderResult.reason?.message ||
          "Unable to load customer orders."
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const totalStock = products.reduce(
      (sum, product) =>
        sum + Math.max(0, Number(product?.stock || 0)),
      0
    );

    const pendingOrders = orders.filter(
      (order) => getStatus(order) === "PLACED"
    ).length;

    const acceptedOrders = orders.filter(
      (order) => getStatus(order) === "ACCEPTED"
    ).length;

    const deliveredOrders = orders.filter(
      (order) => getStatus(order) === "DELIVERED"
    ).length;

    const rejectedOrders = orders.filter(
      (order) => getStatus(order) === "REJECTED"
    ).length;

    const totalOrderValue = orders.reduce(
      (sum, order) =>
        sum + Math.max(0, Number(order?.totalAmount || 0)),
      0
    );

    return {
      totalProducts: products.length,
      totalStock,
      totalOrders: orders.length,
      pendingOrders,
      acceptedOrders,
      deliveredOrders,
      rejectedOrders,
      totalOrderValue
    };
  }, [products, orders]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const dateA = new Date(
          a?.createdAt || a?.orderDate || a?.date || 0
        ).getTime();

        const dateB = new Date(
          b?.createdAt || b?.orderDate || b?.date || 0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [orders]);

  const handleLogout = () => {
    [
      "ownerInfo",
      "owner",
      "ownerId",
      "ownerEmail",
      "token"
    ].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    navigate("/owner-login");
  };

  const isActive = (path) => location.pathname === path;

  const closeSidebar = () => setSidebarOpen(false);

  const navigation = [
    
    {
      label: "Add Products",
      path: "/owner/add-product",
      icon: PlusCircle
    },
    {
      label: "All Products",
      path: "/owner/products",
      icon: ShoppingBag
    },
    {
      label: "Manage Stock",
      path: "/owner/inventory",
      icon: Boxes
    },
    {
      label: "Customer Orders",
      path: "/owner/orders",
      icon: ClipboardList
    },
    {
      label: "Manage Orders",
      path: "/owner/manage-orders",
      icon: PackageCheck
    },
    {
      label: "Deliveries",
      path: "/owner/deliveries",
      icon: Truck
    },
    {
      label: "View Earnings",
      path: "/owner/earnings",
      icon: Wallet
    },
    {
      label: "Owner Profile",
      path: "/owner/profile",
      icon: UserRound
    }
  ];

  const getStatusClass = (status) => {
    switch (status) {
      case "ACCEPTED":
        return "owner-status accepted";
      case "DELIVERED":
        return "owner-status delivered";
      case "REJECTED":
        return "owner-status rejected";
      default:
        return "owner-status pending";
    }
  };

  const getOrderId = (order) =>
    order?.orderId ?? order?.id ?? "N/A";

  const getCustomerName = (order) =>
    order?.customerName ||
    order?.customer?.name ||
    order?.customer?.fullName ||
    order?.userName ||
    "Customer";

  const getOrderDate = (order) => {
    const value =
      order?.createdAt || order?.orderDate || order?.date;

    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString("en-IN");
  };

  return (
    <div className="owner-dashboard">

      {sidebarOpen && (
        <div
          className="owner-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`owner-sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="owner-sidebar-brand">
          <div className="owner-brand-icon">
            <Store size={25} />
          </div>

          <div>
            <h2>VILLORA</h2>
            <span>Owner Panel</span>
          </div>

          <button
            className="owner-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="owner-sidebar-profile">
          {profileImage ? (
            <img
              src={profileImage}
              alt="Owner"
              className="owner-sidebar-avatar"
            />
          ) : (
            <div className="owner-sidebar-avatar-placeholder">
              <UserRound size={24} />
            </div>
          )}

          <div className="owner-sidebar-profile-info">
            <strong>{ownerName}</strong>
            <span>{shopName}</span>
          </div>
        </div>

        <div className="owner-sidebar-label">
          MAIN MENU
        </div>

        <nav className="owner-sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={
                  isActive(item.path) ? "active" : ""
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="owner-sidebar-bottom">
          <button
            className="owner-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="owner-dashboard-main">

        {/* HEADER */}
        <header className="owner-dashboard-header">
          <div className="owner-header-left">
            <button
              className="owner-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1>Dashboard Overview</h1>
              <p>
                Welcome back, {ownerName}! Here's your shop
                performance.
              </p>
            </div>
          </div>

          <div className="owner-header-right">
            <button
              className="owner-refresh-btn"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "owner-spinning" : ""}
              />
              <span>
                {refreshing ? "Refreshing..." : "Refresh"}
              </span>
            </button>

            <Link
              to="/owner/profile"
              className="owner-header-profile"
            >
              {profileImage ? (
                <img src={profileImage} alt={ownerName} />
              ) : (
                <div className="owner-header-avatar-placeholder">
                  <UserRound size={21} />
                </div>
              )}

              <div>
                <strong>{ownerName}</strong>
                <span>{shopName}</span>
              </div>
            </Link>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="owner-welcome-banner">
          <div className="owner-welcome-content">
            <span className="owner-welcome-tag">
              <Store size={15} /> OWNER DASHBOARD
            </span>

            <h2>Grow Your Business with Villora</h2>

            <p>
              Manage your products, monitor customer orders,
              and keep track of your shop performance in one place.
            </p>

            <Link
              to="/owner/products"
              className="owner-welcome-button"
            >
              <ShoppingBag size={17} />
              Manage Products
            </Link>
          </div>

          <div className="owner-welcome-decoration">
            <Store size={105} strokeWidth={1.1} />
          </div>
        </section>

        {/* LOADING */}
        {loading && (
          <div className="owner-dashboard-message">
            <RefreshCw size={20} className="owner-spinning" />
            <span>Loading dashboard information...</span>
          </div>
        )}

        {/* PRODUCT ERROR */}
        {!loading && productError && (
          <div className="owner-dashboard-error">
            <AlertCircle size={19} />
            <span>Products: {productError}</span>
          </div>
        )}

        {/* ORDER ERROR */}
        {!loading && orderError && (
          <div className="owner-dashboard-error">
            <AlertCircle size={19} />
            <span>Orders: {orderError}</span>
          </div>
        )}

        {/* STATISTICS */}
        <section className="owner-stats-section">
          <div className="owner-section-heading">
            <div>
              <h2>Business Statistics</h2>
              <p>Overview of your shop activity</p>
            </div>
          </div>

          <div className="owner-stats-grid">

            <div className="owner-stat-card products-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <ShoppingBag size={23} />
                </div>
                <span className="owner-stat-label">
                  PRODUCTS
                </span>
              </div>

              <h3>{stats.totalProducts}</h3>
              <p>Total products listed</p>
            </div>

            <div className="owner-stat-card stock-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <Boxes size={23} />
                </div>
                <span className="owner-stat-label">
                  INVENTORY
                </span>
              </div>

              <h3>{stats.totalStock}</h3>
              <p>Total available stock units</p>
            </div>

            <div className="owner-stat-card orders-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <ClipboardList size={23} />
                </div>
                <span className="owner-stat-label">
                  ORDERS
                </span>
              </div>

              <h3>{stats.totalOrders}</h3>
              <p>Total customer orders</p>
            </div>

            <div className="owner-stat-card pending-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <Clock size={23} />
                </div>
                <span className="owner-stat-label">
                  PENDING
                </span>
              </div>

              <h3>{stats.pendingOrders}</h3>
              <p>Orders waiting for approval</p>
            </div>

            <div className="owner-stat-card accepted-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <CheckCircle size={23} />
                </div>
                <span className="owner-stat-label">
                  ACCEPTED
                </span>
              </div>

              <h3>{stats.acceptedOrders}</h3>
              <p>Orders accepted by you</p>
            </div>

            <div className="owner-stat-card earnings-card">
              <div className="owner-stat-top">
                <div className="owner-stat-icon">
                  <IndianRupee size={23} />
                </div>
                <span className="owner-stat-label">
                  ORDER VALUE
                </span>
              </div>

              <h3 className="owner-money-value">
                {money(stats.totalOrderValue)}
              </h3>
              <p>Total value of customer orders</p>
            </div>

          </div>
        </section>

        {/* ORDER STATUS SUMMARY */}
        <section className="owner-status-section">
          <div className="owner-section-heading">
            <div>
              <h2>Order Status Summary</h2>
              <p>Track your customer order progress</p>
            </div>

            <Link
              to="/owner/orders"
              className="owner-view-all"
            >
              View All Orders
            </Link>
          </div>

          <div className="owner-status-grid">
            <div className="owner-status-item">
              <div className="owner-status-item-icon pending">
                <Clock size={21} />
              </div>
              <div>
                <h3>{stats.pendingOrders}</h3>
                <p>Pending Orders</p>
              </div>
            </div>

            <div className="owner-status-item">
              <div className="owner-status-item-icon accepted">
                <CheckCircle size={21} />
              </div>
              <div>
                <h3>{stats.acceptedOrders}</h3>
                <p>Accepted Orders</p>
              </div>
            </div>

            <div className="owner-status-item">
              <div className="owner-status-item-icon delivered">
                <Truck size={21} />
              </div>
              <div>
                <h3>{stats.deliveredOrders}</h3>
                <p>Delivered Orders</p>
              </div>
            </div>

            <div className="owner-status-item">
              <div className="owner-status-item-icon rejected">
                <XCircle size={21} />
              </div>
              <div>
                <h3>{stats.rejectedOrders}</h3>
                <p>Rejected Orders</p>
              </div>
            </div>
          </div>
        </section>

        {/* RECENT ORDERS */}
        <section className="owner-recent-orders">
          <div className="owner-section-heading">
            <div>
              <h2>Recent Customer Orders</h2>
              <p>Your latest five customer orders</p>
            </div>

            <Link
              to="/owner/orders"
              className="owner-view-all"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="owner-dashboard-message">
              Loading recent orders...
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="owner-empty-state">
              <div className="owner-empty-icon">
                <ClipboardList size={32} />
              </div>
              <h3>No Orders Yet</h3>
              <p>
                Customer orders will appear here when someone
                places an order from your shop.
              </p>
            </div>
          ) : (
            <div className="owner-table-wrapper">
              <table className="owner-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order, index) => {
                    const status = getStatus(order);

                    return (
                      <tr
                        key={getOrderId(order) || index}
                      >
                        <td>
                          <strong>
                            #{getOrderId(order)}
                          </strong>
                        </td>

                        <td>{getCustomerName(order)}</td>

                        <td>
                          <span className="owner-order-date">
                            <CalendarDays size={14} />
                            {getOrderDate(order)}
                          </span>
                        </td>

                        <td className="owner-order-amount">
                          {money(order?.totalAmount)}
                        </td>

                        <td>
                          <span className={getStatusClass(status)}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* QUICK NAVIGATION */}
        <section className="owner-actions-section">
          <div className="owner-section-heading">
            <div>
              <h2>Manage Your Shop</h2>
              <p>Access your important shop management pages</p>
            </div>
          </div>

          <div className="owner-actions-grid">
            <Link
              to="/owner/add-product"
              className="owner-action-card"
            >
              <div className="owner-action-icon">
                <PlusCircle size={23} />
              </div>
              <div>
                <h3>Add New Product</h3>
                <p>Add products to your shop</p>
              </div>
            </Link>

            <Link
              to="/owner/products"
              className="owner-action-card"
            >
              <div className="owner-action-icon">
                <ShoppingBag size={23} />
              </div>
              <div>
                <h3>Manage Products</h3>
                <p>View and update products</p>
              </div>
            </Link>

            <Link
              to="/owner/orders"
              className="owner-action-card"
            >
              <div className="owner-action-icon">
                <ClipboardList size={23} />
              </div>
              <div>
                <h3>Customer Orders</h3>
                <p>View customer purchases</p>
              </div>
            </Link>

            <Link
              to="/owner/earnings"
              className="owner-action-card"
            >
              <div className="owner-action-icon">
                <Wallet size={23} />
              </div>
              <div>
                <h3>View Earnings</h3>
                <p>Check your payment details</p>
              </div>
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="owner-dashboard-footer">
          <p>
            © {new Date().getFullYear()} Villora. All rights reserved.
          </p>
          <span>Owner Dashboard</span>
        </footer>

      </main>
    </div>
  );
};

export default OwnerDashboard;
