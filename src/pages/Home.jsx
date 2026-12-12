
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  Store,
  ShoppingBag,
  Grid3X3,
  Search,
  MapPin,
  Info,
  Phone,
  HelpCircle,
  UserRound,
  Truck,
  ShieldCheck,
  ArrowRight,
  ShoppingBasket,
  ChevronDown,
  ShoppingCart,
  Users,
  Package,
} from "lucide-react";

import "./Home.css";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const publicLinks = [
    {
      name: "Nearby Shops",
      path: "/shops",
      icon: Store,
      description: "Discover shops around your village.",
    },
    {
      name: "All Shops",
      path: "/all-shops",
      icon: ShoppingBag,
      description: "Explore shops available on VILORA.",
    },
    {
      name: "Products",
      path: "/products",
      icon: ShoppingBasket,
      description: "Explore products from local shops.",
    },
    {
      name: "Categories",
      path: "/categories",
      icon: Grid3X3,
      description: "Find products by category.",
    },
    {
      name: "Search",
      path: "/search",
      icon: Search,
      description: "Search for shops and products.",
    },
    {
      name: "Select Location",
      path: "/location",
      icon: MapPin,
      description: "Choose your village or location.",
    },
    {
      name: "About VILORA",
      path: "/about",
      icon: Info,
      description: "Learn about our marketplace.",
    },
    {
      name: "Contact",
      path: "/contact",
      icon: Phone,
      description: "Get in touch with us.",
    },
    {
      name: "Help & Support",
      path: "/help",
      icon: HelpCircle,
      description: "Get help with your orders.",
    },
  ];

  const loginRoles = [
    {
      title: "Customer",
      description: "Shop products from nearby stores.",
      icon: ShoppingCart,
      path: "/customer/login",
      color: "customer",
    },
    {
      title: "Shop Owner",
      description: "Manage your shop and orders.",
      icon: Store,
      path: "/owner-login",
      color: "shop",
    },
    {
      title: "Delivery Partner",
      description: "Manage deliveries and earnings.",
      icon: Truck,
      path: "/delivery/login",
      color: "delivery",
    },
    {
      title: "Administrator",
      description: "Manage the VILORA platform.",
      icon: ShieldCheck,
      path: "/admin/login",
      color: "admin",
    },
  ];

  const registerRoles = [
    {
      title: "Customer",
      description: "Create an account and shop locally.",
      icon: ShoppingCart,
      path: "/customer/register",
      color: "customer",
    },
    {
      title: "Shop Owner",
      description: "Register your shop on VILORA.",
      icon: Store,
      path: "/shop/register",
      color: "shop",
    },
    {
      title: "Delivery Partner",
      description: "Join our local delivery network.",
      icon: Truck,
      path: "/delivery/register",
      color: "delivery",
    },
  ];

  const closeAll = () => {
    setMenuOpen(false);
    setLoginOpen(false);
    setRegisterOpen(false);
  };

  const toggleLogin = () => {
    setLoginOpen(!loginOpen);
    setRegisterOpen(false);
    setMenuOpen(false);
  };

  const toggleRegister = () => {
    setRegisterOpen(!registerOpen);
    setLoginOpen(false);
    setMenuOpen(false);
  };

  const RoleCard = ({ role, type }) => {
    const Icon = role.icon;

    return (
      <div className={`vilora-role-card ${role.color}`}>
        <div className="vilora-role-icon">
          <Icon size={24} />
        </div>

        <div className="vilora-role-content">
          <h4>{role.title}</h4>
          <p>{role.description}</p>

          <Link
            to={role.path}
            className="vilora-role-action"
            onClick={closeAll}
          >
            {type === "login" ? "Login Now" : "Register Now"}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="vilora-home">

      {/* ================= NAVBAR ================= */}

      <header className="vilora-navbar">
        <div className="vilora-nav-container">

          {/* LOGO */}

          <Link to="/" className="vilora-logo" onClick={closeAll}>
            <div className="vilora-logo-icon">
              <Store size={25} />
            </div>

            <div className="vilora-logo-text">
              <span>VILORA</span>
              <small>LOCAL COMMERCE</small>
            </div>
          </Link>

          {/* NAV LINKS */}

          <nav className={`vilora-nav-links ${menuOpen ? "active" : ""}`}>
            <Link to="/" onClick={closeAll}>
              Home
            </Link>

            <Link to="/shops" onClick={closeAll}>
              Nearby Shops
            </Link>

            <Link to="/all-shops" onClick={closeAll}>
              All Shops
            </Link>

            <Link to="/products" onClick={closeAll}>
              Products
            </Link>

            <Link to="/categories" onClick={closeAll}>
              Categories
            </Link>

            <Link to="/location" onClick={closeAll}>
              <MapPin size={16} />
              Location
            </Link>

            {/* LOGIN BUTTON */}

            <div className="vilora-dropdown-wrapper">
              <button
                className="vilora-login-btn"
                onClick={toggleLogin}
                type="button"
              >
                <UserRound size={17} />
                Login
                <ChevronDown
                  size={15}
                  className={loginOpen ? "vilora-rotate" : ""}
                />
              </button>

              {loginOpen && (
                <div className="vilora-dropdown-menu">
                  <div className="vilora-dropdown-header">
                    <h3>Welcome Back!</h3>
                    <p>Select your account to login</p>
                  </div>

                  {loginRoles.map((role) => (
                    <RoleCard
                      key={role.title}
                      role={role}
                      type="login"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* REGISTER BUTTON */}

            <div className="vilora-dropdown-wrapper">
              <button
                className="vilora-register-btn"
                onClick={toggleRegister}
                type="button"
              >
                <Users size={17} />
                Register
                <ChevronDown
                  size={15}
                  className={registerOpen ? "vilora-rotate" : ""}
                />
              </button>

              {registerOpen && (
                <div className="vilora-dropdown-menu vilora-register-menu">
                  <div className="vilora-dropdown-header">
                    <h3>Join VILORA</h3>
                    <p>Select your account type to register</p>
                  </div>

                  {registerRoles.map((role) => (
                    <RoleCard
                      key={role.title}
                      role={role}
                      type="register"
                    />
                  ))}

                  <div className="vilora-dropdown-footer">
                    <ShieldCheck size={15} />
                    Secure registration for VILORA members
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* MOBILE MENU BUTTON */}

          <button
            className="vilora-mobile-menu"
            onClick={() => {
              setMenuOpen(!menuOpen);
              setLoginOpen(false);
              setRegisterOpen(false);
            }}
            type="button"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </header>

      {/* ================= HERO SECTION ================= */}

      <section className="vilora-hero">
        <div className="vilora-hero-container">

          <div className="vilora-hero-content">
            <div className="vilora-hero-badge">
              <MapPin size={15} />
              Your Village. Your Marketplace.
            </div>

            <h1>
              Local Shops.
              <br />
              <span>One Digital Marketplace.</span>
            </h1>

            <p>
              Discover local stores, shop products from your neighborhood,
              support small businesses, and get your orders delivered
              right to your doorstep.
            </p>

            <div className="vilora-hero-buttons">
              <Link to="/shops" className="vilora-primary-btn">
                Explore Nearby Shops
                <ArrowRight size={18} />
              </Link>

              <Link to="/products" className="vilora-secondary-btn">
                Explore Products
              </Link>
            </div>

            <div className="vilora-hero-stats">
              <div>
                <strong>Local</strong>
                <span>Shops</span>
              </div>

              <div>
                <strong>Easy</strong>
                <span>Shopping</span>
              </div>

              <div>
                <strong>Fast</strong>
                <span>Delivery</span>
              </div>
            </div>
          </div>

          {/* HERO ILLUSTRATION */}

          <div className="vilora-hero-visual">
            <div className="vilora-hero-circle"></div>

            <div className="vilora-hero-card">
              <div className="vilora-hero-store">
                <Store size={55} />
              </div>

              <h3>Your Local Market</h3>
              <p>Everything nearby, all in one place</p>

              <div className="vilora-hero-product-row">
                <div className="vilora-product-mini">
                  <ShoppingBasket size={23} />
                </div>

                <div className="vilora-product-mini">
                  <Package size={23} />
                </div>

                <div className="vilora-product-mini">
                  <ShoppingBag size={23} />
                </div>
              </div>
            </div>

            <div className="vilora-floating-card vilora-floating-top">
              <Store size={18} />
              <div>
                <strong>Local Shops</strong>
                <small>Near you</small>
              </div>
            </div>

            <div className="vilora-floating-card vilora-floating-bottom">
              <Truck size={18} />
              <div>
                <strong>Doorstep Delivery</strong>
                <small>Convenient & easy</small>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= QUICK LINKS ================= */}

      <section className="vilora-quick-section">
        <div className="vilora-container">

          <div className="vilora-section-heading">
            <span>QUICK ACCESS</span>
            <h2>Explore VILORA</h2>
            <p>Everything you need to explore your local marketplace.</p>
          </div>

          <div className="vilora-quick-grid">
            <Link to="/shops" className="vilora-quick-card">
              <div className="vilora-quick-icon">
                <Store size={22} />
              </div>
              <h3>Nearby Shops</h3>
              <p>Find shops around you</p>
              <ArrowRight size={16} />
            </Link>

            <Link to="/products" className="vilora-quick-card">
              <div className="vilora-quick-icon orange">
                <ShoppingBasket size={22} />
              </div>
              <h3>Products</h3>
              <p>Explore local products</p>
              <ArrowRight size={16} />
            </Link>

            <Link to="/categories" className="vilora-quick-card">
              <div className="vilora-quick-icon">
                <Grid3X3 size={22} />
              </div>
              <h3>Categories</h3>
              <p>Browse different categories</p>
              <ArrowRight size={16} />
            </Link>

            <Link to="/location" className="vilora-quick-card">
              <div className="vilora-quick-icon orange">
                <MapPin size={22} />
              </div>
              <h3>Your Location</h3>
              <p>Select your village</p>
              <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* ================= PUBLIC NAVIGATION ================= */}

      <section className="vilora-public-section">
        <div className="vilora-container">

          <div className="vilora-section-heading">
            <span>DISCOVER</span>
            <h2>Explore Our Marketplace</h2>
            <p>Discover all the services available on VILORA.</p>
          </div>

          <div className="vilora-public-grid">
            {publicLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.path}
                  className="vilora-public-card"
                  key={item.name}
                >
                  <div className="vilora-public-icon">
                    <Icon size={22} />
                  </div>

                  <div className="vilora-public-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>

                  <ArrowRight className="vilora-public-arrow" size={17} />
                </Link>
              );
            })}
          </div>

        </div>
      </section>

  {/* ================= ACCOUNT PORTALS ================= */}

      <section className="vilora-portal-section">
        <div className="vilora-container">

          <div className="vilora-section-heading">
            <span>JOIN OUR COMMUNITY</span>
            <h2>One Platform. Everyone Connected.</h2>
            <p>
              Whether you shop, sell, or deliver, VILORA connects
              your village digitally.
            </p>
          </div>

          <div className="vilora-portal-grid">

            {/* CUSTOMER */}

            <div className="vilora-portal-card">
              <div className="vilora-portal-icon customer">
                <ShoppingCart size={27} />
              </div>

              <h3>Customer</h3>
              <p>
                Discover products, shop from local stores,
                place orders and track your deliveries.
              </p>

              <Link to="/customer/login" className="vilora-portal-link">
                Customer Login <ArrowRight size={16} />
              </Link>

              <Link to="/customer/register" className="vilora-portal-register">
                Create Customer Account
              </Link>
            </div>

            {/* SHOP OWNER */}

            <div className="vilora-portal-card">
              <div className="vilora-portal-icon shop">
                <Store size={27} />
              </div>

              <h3>Shop Owner</h3>
              <p>
                Grow your business, manage products, receive orders
                and reach more local customers.
              </p>

              <Link to="/shop/login" className="vilora-portal-link">
                Shop Owner Login <ArrowRight size={16} />
              </Link>

              <Link to="/shop/register" className="vilora-portal-register">
                Register Your Shop
              </Link>
            </div>

            {/* DELIVERY PARTNER */}

            <div className="vilora-portal-card">
              <div className="vilora-portal-icon delivery">
                <Truck size={27} />
              </div>

              <h3>Delivery Partner</h3>
              <p>
                Join the delivery network, deliver local orders
                and earn through deliveries.
              </p>

              <Link to="/delivery/login" className="vilora-portal-link">
                Partner Login <ArrowRight size={16} />
              </Link>

              <Link to="/delivery/register" className="vilora-portal-register">
                Become a Delivery Partner
              </Link>
            </div>

            {/* ADMIN */}

            <div className="vilora-portal-card">
              <div className="vilora-portal-icon admin">
                <ShieldCheck size={27} />
              </div>

              <h3>Administrator</h3>
              <p>
                Manage users, shops, orders, delivery partners
                and the entire VILORA platform.
              </p>

              <Link to="/admin/login" className="vilora-portal-link">
                Admin Login <ArrowRight size={16} />
              </Link>

              <div className="vilora-portal-admin-note">
                Administrator accounts are restricted.
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}

      <section className="vilora-how-section">
        <div className="vilora-container">

          <div className="vilora-section-heading">
            <span>SIMPLE & CONVENIENT</span>
            <h2>How VILORA Works</h2>
            <p>Shopping from your village has never been easier.</p>
          </div>

          <div className="vilora-how-grid">

            <div className="vilora-how-card">
              <div className="vilora-how-number">01</div>
              <div className="vilora-how-icon">
                <MapPin size={27} />
              </div>
              <h3>Select Location</h3>
              <p>Select your village and discover local stores.</p>
            </div>

            <div className="vilora-how-card">
              <div className="vilora-how-number">02</div>
              <div className="vilora-how-icon orange">
                <ShoppingBasket size={27} />
              </div>
              <h3>Explore & Shop</h3>
              <p>Browse products and shop from your favorite stores.</p>
            </div>

            <div className="vilora-how-card">
              <div className="vilora-how-number">03</div>
              <div className="vilora-how-icon">
                <Package size={27} />
              </div>
              <h3>Place Your Order</h3>
              <p>Place your order with a simple checkout process.</p>
            </div>

            <div className="vilora-how-card">
              <div className="vilora-how-number">04</div>
              <div className="vilora-how-icon orange">
                <Truck size={27} />
              </div>
              <h3>Get Delivery</h3>
              <p>Receive your order through a local delivery partner.</p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= PARTNER CTA ================= */}

      <section className="vilora-partner-section">
        <div className="vilora-container">

          <div className="vilora-partner-content">
            <div>
              <span className="vilora-partner-label">GROW WITH VILORA</span>
              <h2>Bring Your Local Business Online</h2>
              <p>
                Join VILORA and connect your shop with customers
                across your village and nearby communities.
              </p>
            </div>

            <div className="vilora-partner-buttons">
              <Link to="/shop/register" className="vilora-partner-btn">
                Register Your Shop <ArrowRight size={17} />
              </Link>

              <Link to="/delivery/register" className="vilora-partner-outline">
                Join as Delivery Partner
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ================= FOOTER ================= */}

      <footer className="vilora-footer">
        <div className="vilora-container">

          <div className="vilora-footer-main">

            <div className="vilora-footer-brand">
              <Link to="/" className="vilora-logo">
                <div className="vilora-logo-icon">
                  <Store size={23} />
                </div>

                <div className="vilora-logo-text">
                  <span>VILORA</span>
                  <small>LOCAL COMMERCE</small>
                </div>
              </Link>

              <p>
                Connecting local shops, customers and delivery partners
                through one digital village marketplace.
              </p>
            </div>

            <div className="vilora-footer-links">
              <h4>Explore</h4>
              <Link to="/shops">Nearby Shops</Link>
              <Link to="/all-shops">All Shops</Link>
              <Link to="/products">Products</Link>
              <Link to="/categories">Categories</Link>
            </div>

            <div className="vilora-footer-links">
              <h4>Accounts</h4>
              <Link to="/customer/login">Customer Login</Link>
              <Link to="/shop/login">Shop Owner Login</Link>
              <Link to="/delivery/login">Delivery Login</Link>
              <Link to="/admin/login">Admin Login</Link>
            </div>

            <div className="vilora-footer-links">
              <h4>Support</h4>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/help">Help & Support</Link>
              <Link to="/location">Location</Link>
            </div>

          </div>

          <div className="vilora-footer-bottom">
            <p>© {new Date().getFullYear()} VILORA. All rights reserved.</p>

            <p className="vilora-footer-tagline">
              Local Shops. One Digital Marketplace.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default Home;
