
import React from "react";
import { Link } from "react-router-dom";
import {
  Store,
  ShoppingBasket,
  Truck,
  Users,
  MapPin,
  Heart,
  Target,
  Eye,
  ArrowRight,
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Smartphone,
  Package,
  Leaf,
  Handshake,
  Globe,
  CheckCircle2,
} from "lucide-react";

import "./About.css";

function About() {
  const features = [
    {
      icon: Store,
      title: "Local Shop Discovery",
      description:
        "Discover grocery stores, general stores, and local businesses available in your village and nearby locations.",
    },
    {
      icon: ShoppingBasket,
      title: "Easy Online Shopping",
      description:
        "Browse products, compare prices, add items to your cart, and place orders with ease.",
    },
    {
      icon: Truck,
      title: "Local Delivery",
      description:
        "Connect with local delivery partners and receive products at your doorstep.",
    },
    {
      icon: MapPin,
      title: "Village-Based Marketplace",
      description:
        "Find shops and products based on your selected village or nearby location.",
    },
    {
      icon: ShieldCheck,
      title: "Trusted Shopping",
      description:
        "A platform designed to bring customers and local businesses together in a reliable digital environment.",
    },
    {
      icon: Smartphone,
      title: "Digital Convenience",
      description:
        "Access your marketplace through a simple and user-friendly digital platform.",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: MapPin,
      title: "Choose Your Location",
      description:
        "Select your village or location to discover nearby stores.",
    },
    {
      number: "02",
      icon: Store,
      title: "Explore Local Shops",
      description:
        "Browse local stores and explore the products they offer.",
    },
    {
      number: "03",
      icon: ShoppingCart,
      title: "Place Your Order",
      description:
        "Select your products, add them to the cart, and place your order.",
    },
    {
      number: "04",
      icon: Truck,
      title: "Receive Your Delivery",
      description:
        "Your order is prepared and delivered by a local delivery partner.",
    },
  ];

  return (
    <div className="vilora-about-page">

      {/* ================= NAVBAR ================= */}

      <header className="about-navbar">
        <div className="about-nav-container">

          <Link to="/" className="about-logo">
            <div className="about-logo-icon">
              <Store size={24} />
            </div>

            <div className="about-logo-text">
              <span>VILORA</span>
              <small>LOCAL COMMERCE</small>
            </div>
          </Link>

          <nav className="about-nav-links">
            <Link to="/">Home</Link>
            <Link to="/shops">Nearby Shops</Link>
            <Link to="/products">Products</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/about" className="about-nav-active">
              About
            </Link>
          </nav>

          <Link to="/customer/login" className="about-nav-login">
            Login <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* ================= HERO ================= */}

      <section className="about-hero">
        <div className="about-container">
          <div className="about-hero-content">

            <div className="about-badge">
              <Heart size={15} />
              Empowering Local Communities
            </div>

            <h1>
              Bringing Your Village
              <br />
              <span>Closer to the Digital World</span>
            </h1>

            <p>
              VILORA is a hyperlocal digital marketplace designed to connect
              village customers, local shop owners, and delivery partners
              through one simple platform.
            </p>

            <div className="about-hero-buttons">
              <Link to="/shops" className="about-primary-btn">
                Explore Marketplace
                <ArrowRight size={18} />
              </Link>

              <Link to="/" className="about-secondary-btn">
                <ArrowLeft size={16} />
                Back to Home
              </Link>
            </div>

            <div className="about-hero-points">
              <div>
                <CheckCircle2 size={17} />
                <span>Support Local Businesses</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Simple Digital Shopping</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Community Connected</span>
              </div>
            </div>

          </div>

          {/* HERO VISUAL */}

          <div className="about-hero-visual">

            <div className="about-visual-circle"></div>

            <div className="about-main-visual-card">
              <div className="about-visual-store">
                <Store size={60} />
              </div>

              <h3>Village Marketplace</h3>
              <p>Everything local, all in one place</p>

              <div className="about-visual-icons">
                <div><ShoppingBasket size={23} /></div>
                <div><Package size={23} /></div>
                <div><Truck size={23} /></div>
              </div>
            </div>

            <div className="about-floating-card about-float-1">
              <Users size={20} />
              <div>
                <strong>Community</strong>
                <small>Connected Together</small>
              </div>
            </div>

            <div className="about-floating-card about-float-2">
              <Leaf size={20} />
              <div>
                <strong>Local Growth</strong>
                <small>Supporting Businesses</small>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= ABOUT VILORA ================= */}

      <section className="about-intro-section">
        <div className="about-container">

          <div className="about-intro-grid">

            <div className="about-intro-left">
              <span className="about-section-label">WHO WE ARE</span>

              <h2>
                A Marketplace Built
                <br />
                <span>For Local Communities</span>
              </h2>

              <p>
                Many village shops provide essential products to their
                communities, but customers often need to physically visit
                multiple stores to find what they need.
              </p>

              <p>
                VILORA brings these local businesses together into a single
                digital marketplace. Customers can explore nearby shops,
                discover products, place orders, and connect with local
                delivery services.
              </p>

              <p>
                Our platform helps small businesses become digitally
                accessible while making everyday shopping more convenient
                for local customers.
              </p>

              <Link to="/all-shops" className="about-text-link">
                Explore Local Shops
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="about-intro-right">

              <div className="about-intro-card">
                <div className="about-intro-card-icon">
                  <Globe size={28} />
                </div>

                <h3>Local Commerce Goes Digital</h3>

                <p>
                  Bringing traditional local businesses into the digital
                  marketplace without losing their community identity.
                </p>
              </div>

              <div className="about-intro-card about-intro-card-orange">
                <div className="about-intro-card-icon">
                  <Handshake size={28} />
                </div>

                <h3>Connecting Everyone</h3>

                <p>
                  Customers, shop owners, and delivery partners work
                  together through one connected ecosystem.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ================= MISSION & VISION ================= */}

      <section className="about-mission-section">
        <div className="about-container">

          <div className="about-section-heading">
            <span>OUR PURPOSE</span>
            <h2>Mission & Vision</h2>
            <p>Building a stronger digital future for local communities.</p>
          </div>

          <div className="about-mission-grid">

            <div className="about-mission-card">
              <div className="about-mission-icon">
                <Target size={30} />
              </div>

              <span>OUR MISSION</span>

              <h3>Empowering Every Local Shop</h3>

              <p>
                Our mission is to provide small village businesses with
                digital opportunities, improve shopping convenience,
                connect customers with local products, and create new
                earning opportunities for delivery partners.
              </p>
            </div>

            <div className="about-mission-card about-vision-card">
              <div className="about-mission-icon">
                <Eye size={30} />
              </div>

              <span>OUR VISION</span>

              <h3>A Digitally Connected Village</h3>

              <p>
                We envision villages where every local business can
                participate in digital commerce, every customer can
                conveniently discover nearby products, and every
                community can benefit from technology.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ================= PLATFORM FEATURES ================= */}

      <section className="about-features-section">
        <div className="about-container">

          <div className="about-section-heading">
            <span>WHAT WE OFFER</span>
            <h2>Everything Local, Connected</h2>
            <p>
              Powerful features designed to simplify village commerce.
            </p>
          </div>

          <div className="about-features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div className="about-feature-card" key={index}>
                  <div className={`about-feature-icon ${index % 2 === 1 ? "orange" : ""}`}>
                    <Icon size={25} />
                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ================= HOW VILORA WORKS ================= */}

      <section className="about-how-section">
        <div className="about-container">

          <div className="about-section-heading">
            <span>THE PROCESS</span>
            <h2>How VILORA Works</h2>
            <p>Four simple steps to make local shopping easier.</p>
          </div>

          <div className="about-how-grid">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div className="about-how-card" key={step.number}>
                  <span className="about-step-number">{step.number}</span>

                  <div className="about-how-icon">
                    <Icon size={26} />
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ================= WHO CAN USE VILORA ================= */}

      <section className="about-users-section">
        <div className="about-container">

          <div className="about-section-heading">
            <span>OUR COMMUNITY</span>
            <h2>Built for Everyone</h2>
            <p>Every member plays an important role in our marketplace.</p>
          </div>

          <div className="about-users-grid">

            <div className="about-user-card">
              <div className="about-user-icon customer">
                <ShoppingCart size={28} />
              </div>

              <h3>Customers</h3>

              <p>
                Discover nearby shops, browse products, shop conveniently,
                and track your orders.
              </p>

              <Link to="/customer/register">
                Join as Customer <ArrowRight size={15} />
              </Link>
            </div>

            <div className="about-user-card">
              <div className="about-user-icon shop">
                <Store size={28} />
              </div>

              <h3>Shop Owners</h3>

              <p>
                Bring your shop online, manage products, reach customers,
                and grow your local business.
              </p>

              <Link to="/shop/register">
                Register Your Shop <ArrowRight size={15} />
              </Link>
            </div>

            <div className="about-user-card">
              <div className="about-user-icon delivery">
                <Truck size={28} />
              </div>

              <h3>Delivery Partners</h3>

              <p>
                Become part of the local delivery network and earn
                through delivering customer orders.
              </p>

              <Link to="/delivery/register">
                Join Our Network <ArrowRight size={15} />
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* ================= BENEFITS ================= */}

      <section className="about-benefits-section">
        <div className="about-container">

          <div className="about-benefits-grid">

            <div className="about-benefits-content">
              <span className="about-section-label">WHY VILORA?</span>

              <h2>
                Technology That
                <br />
                <span>Strengthens Communities</span>
              </h2>

              <p>
                We believe technology should make local communities
                stronger. VILORA focuses on creating a marketplace
                that benefits customers, local businesses, and
                delivery partners together.
              </p>

              <div className="about-benefit-list">
                <div>
                  <CheckCircle2 size={19} />
                  <span>Improved visibility for village shops</span>
                </div>

                <div>
                  <CheckCircle2 size={19} />
                  <span>Convenient product discovery and shopping</span>
                </div>

                <div>
                  <CheckCircle2 size={19} />
                  <span>Local employment opportunities</span>
                </div>

                <div>
                  <CheckCircle2 size={19} />
                  <span>Community-centered digital commerce</span>
                </div>

                <div>
                  <CheckCircle2 size={19} />
                  <span>Connected local shopping ecosystem</span>
                </div>
              </div>
            </div>

            <div className="about-benefits-visual">
              <div className="about-benefits-big-circle">
                <Store size={65} />

                <div className="about-benefits-center-text">
                  <strong>VILORA</strong>
                  <span>LOCAL COMMERCE</span>
                </div>
              </div>

              <div className="about-benefit-bubble bubble-1">
                <ShoppingBasket size={21} />
                <span>Customers</span>
              </div>

              <div className="about-benefit-bubble bubble-2">
                <Store size={21} />
                <span>Shops</span>
              </div>

              <div className="about-benefit-bubble bubble-3">
                <Truck size={21} />
                <span>Delivery</span>
              </div>
            </div>

          </div>

        </div>
      </section>

  {/* ================= CALL TO ACTION ================= */}

      <section className="about-cta-section">
        <div className="about-container">

          <div className="about-cta-card">
            <div className="about-cta-icon">
              <Heart size={30} />
            </div>

            <span>BE PART OF THE CHANGE</span>

            <h2>
              Let's Build a Stronger
              <br />
              Local Marketplace Together
            </h2>

            <p>
              Shop locally, support businesses, and become part
              of the VILORA community.
            </p>

            <div className="about-cta-buttons">
              <Link to="/products" className="about-cta-primary">
                Start Shopping <ArrowRight size={17} />
              </Link>

              <Link to="/shop/register" className="about-cta-secondary">
                Register Your Shop
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ================= FOOTER ================= */}

      <footer className="about-footer">
        <div className="about-container">

          <div className="about-footer-main">

            <div className="about-footer-brand">
              <Link to="/" className="about-logo">
                <div className="about-logo-icon">
                  <Store size={23} />
                </div>

                <div className="about-logo-text">
                  <span>VILORA</span>
                  <small>LOCAL COMMERCE</small>
                </div>
              </Link>

              <p>
                Connecting local shops, customers, and delivery
                partners through one digital marketplace.
              </p>
            </div>

            <div className="about-footer-column">
              <h4>Marketplace</h4>
              <Link to="/shops">Nearby Shops</Link>
              <Link to="/all-shops">All Shops</Link>
              <Link to="/products">Products</Link>
              <Link to="/categories">Categories</Link>
            </div>

            <div className="about-footer-column">
              <h4>Company</h4>
              <Link to="/">Home</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/help">Support</Link>
            </div>

            <div className="about-footer-column">
              <h4>Join VILORA</h4>
              <Link to="/customer/register">Customer</Link>
              <Link to="/shop/register">Shop Owner</Link>
              <Link to="/delivery/register">Delivery Partner</Link>
              <Link to="/admin/login">Admin Login</Link>
            </div>

          </div>

          <div className="about-footer-bottom">
            <p>© {new Date().getFullYear()} VILORA. All rights reserved.</p>
            <span>Local Shops. One Digital Marketplace.</span>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default About;
