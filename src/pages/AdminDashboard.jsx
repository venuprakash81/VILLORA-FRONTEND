
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  Users,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  Settings,
  LogOut,
  Search,
  Bell,
  RefreshCw,
  LayoutDashboard
} from "lucide-react";

import "./AdminDashboard.css";

const API = "https://villora-backend.onrender.com/api";
const SERVER = "https://villora-backend.onrender.com";

const menuItems = [
  { name: "Customers", icon: Users, path: "/admin/customers" },
  { name: "Shop Owners", icon: Store, path: "/admin/shop-owners" },
  { name: "Products", icon: Package, path: "/admin/products" },
  { name: "Orders", icon: ShoppingCart, path: "/admin/orders" },
  { name: "Payments", icon: CreditCard, path: "/admin/payments" },
  { name: "Settings", icon: Settings, path: "/admin/settings" }
];

const initialStats = {
  customers: 0,
  owners: 0,
  products: 0,
  orders: 0,
  shopOrders: 0,
  payments: 0
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await fetch(`${API}/admin/dashboard`);

      if (!response.ok) {
        throw new Error(`Dashboard API error: ${response.status}`);
      }

      const data = await response.json();

      setStats({
        customers: Number(data.customers ?? 0),
        owners: Number(data.owners ?? 0),
        products: Number(data.products ?? 0),
        orders: Number(data.orders ?? 0),
        shopOrders: Number(data.shopOrders ?? 0),
        payments: Number(data.payments ?? 0)
      });

      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedAdmin = sessionStorage.getItem("admin");
      if (savedAdmin) setAdmin(JSON.parse(savedAdmin));
    } catch (err) {
      console.error("Invalid admin session", err);
    }

    fetchDashboard();

    const interval = setInterval(fetchDashboard, 15000);

    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const handleNavigation = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  const logout = () => {
    sessionStorage.removeItem("admin");
    navigate("/admin-login", { replace: true });
  };

  const adminImage = admin?.image
    ? admin.image.startsWith("http")
      ? admin.image
      : `${SERVER}/${admin.image.replace(/^\/+/, "")}`
    : "https://placehold.co/100x100?text=Admin";

  const cards = [
    {
      title: "Total Customers",
      value: stats.customers,
      icon: Users,
      color: "blue"
    },
    {
      title: "Shop Owners",
      value: stats.owners,
      icon: Store,
      color: "purple"
    },
    {
      title: "Total Products",
      value: stats.products,
      icon: Package,
      color: "green"
    },
    {
      title: "Customer Orders",
      value: stats.orders,
      icon: ShoppingCart,
      color: "orange"
    },
    {
      title: "Shop Orders",
      value: stats.shopOrders,
      icon: ShoppingCart,
      color: "teal"
    },
    {
      title: "Payment Records",
      value: stats.payments,
      icon: CreditCard,
      color: "pink"
    }
  ];

  return (
    <div className="vilora-dashboard">

      {menuOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${menuOpen ? "sidebar-open" : ""}`}>

        <div className="admin-sidebar-logo">
          <div className="admin-logo-icon">
            <Store size={24} />
          </div>

          <div>
            <h2>VILORA</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-close-menu"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="admin-sidebar-heading">
          MANAGEMENT MENU
        </div>

        <nav className="admin-sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                className="admin-menu-item"
                onClick={() => handleNavigation(item.path)}
              >
                <Icon size={21} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-logout-button" onClick={logout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>

          <p>© 2026 VILORA</p>
        </div>
      </aside>

      <main className="admin-dashboard-main">

        <header className="admin-topbar">

          <div className="admin-topbar-left">
            <button
              className="admin-mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>

            <div>
              <h1>Admin Dashboard</h1>
              <p>Welcome to VILORA administration</p>
            </div>
          </div>

          <div className="admin-topbar-right">

            <div className="admin-search-box">
              <Search size={19} />
              <input placeholder="Search marketplace..." />
            </div>

            <button
              className="admin-notification-button"
              aria-label="Notifications"
            >
              <Bell size={21} />
            </button>

            <div className="admin-profile">
              <img
                src={adminImage}
                alt="Admin"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/100x100?text=Admin";
                }}
              />

              <div>
                <strong>{admin?.name || "Admin"}</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-dashboard-content">

          <div className="admin-welcome-section">
            <div>
              <span className="admin-welcome-label">
                VILORA ADMINISTRATION
              </span>

              <h2>Hello, {admin?.name || "Admin"} 👋</h2>

              <p>
                Manage customers, shop owners, products,
                orders and payments from one place.
              </p>
            </div>

            <div className="admin-welcome-icon">
              <LayoutDashboard size={75} />
            </div>
          </div>

          <div className="admin-section-heading admin-stats-heading">
            <div>
              <h2>Platform Overview</h2>
              <p>Live statistics from your VILORA database.</p>
            </div>

            <button
              className="admin-refresh-button"
              onClick={() => {
                setLoading(true);
                fetchDashboard();
              }}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="admin-dashboard-error">
              {error}
              <button
                onClick={() => {
                  setLoading(true);
                  fetchDashboard();
                }}
              >
                Retry
              </button>
            </div>
          )}

          <div className="admin-stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  className={`admin-stat-card ${card.color}`}
                  key={card.title}
                >
                  <div className="admin-stat-icon">
                    <Icon size={26} />
                  </div>

                  <div>
                    <p>{card.title}</p>
                    <h3>
                      {loading
                        ? "..."
                        : Number(card.value).toLocaleString("en-IN")}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="admin-section-heading">
            <div>
              <h2>Management Pages</h2>
              <p>Select a section to manage your marketplace.</p>
            </div>
          </div>

          <div className="admin-pages-grid">
            {menuItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <button
                  className={`admin-page-card page-${index + 1}`}
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                >
                  <div className="admin-page-icon">
                    <Icon size={26} />
                  </div>

                  <div className="admin-page-info">
                    <h3>{item.name}</h3>
                    <p>Manage {item.name.toLowerCase()}</p>
                  </div>

                  <span className="admin-page-arrow">→</span>
                </button>
              );
            })}
          </div>

          <footer className="admin-footer">
            <span>© 2026 VILORA Admin Panel</span>
            <span>One Digital Marketplace for Local Shops</span>
          </footer>

        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
