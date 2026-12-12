
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  Store,
  Truck,
  CreditCard,
  UserRound,
  MessageCircle,
  Mail,
  Phone,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  HelpCircle,
  ShieldCheck,
  PackageCheck,
  Menu,
  X,
  Headphones,
} from "lucide-react";
import "./Help.css";

function Help() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const whatsappLink = "https://wa.me/916305348465";

  const helpCategories = [
    {
      icon: <ShoppingBag size={23} />,
      title: "Orders & Shopping",
      description: "Help with placing orders, tracking and cancellations.",
      color: "green",
      link: "#faq-orders",
    },
    {
      icon: <CreditCard size={23} />,
      title: "Payments & Refunds",
      description: "Payment problems, refund questions and transactions.",
      color: "orange",
      link: "#faq-payments",
    },
    {
      icon: <Store size={23} />,
      title: "Shop Owners",
      description: "Shop registration, products and managing your store.",
      color: "blue",
      link: "#faq-shop",
    },
    {
      icon: <Truck size={23} />,
      title: "Delivery Partners",
      description: "Delivery registration, orders and partner assistance.",
      color: "purple",
      link: "#faq-delivery",
    },
    {
      icon: <UserRound size={23} />,
      title: "Account & Profile",
      description: "Login, registration and account-related questions.",
      color: "pink",
      link: "#faq-account",
    },
    {
      icon: <ShieldCheck size={23} />,
      title: "Safety & Trust",
      description: "Report issues and learn about safe marketplace usage.",
      color: "yellow",
      link: "#faq-safety",
    },
  ];

  const faqs = [
    {
      id: "faq-orders",
      category: "Orders & Shopping",
      question: "How can I place an order on VILORA?",
      answer:
        "Choose your village or location, explore nearby shops, select the products you need, add them to your cart, and continue to checkout to place your order.",
    },
    {
      id: "faq-orders",
      category: "Orders & Shopping",
      question: "How can I track my order?",
      answer:
        "Once your order is placed, you can track its progress from your customer account under My Orders. Order tracking details will be available as the shop and delivery partner update the order.",
    },
    {
      id: "faq-orders",
      category: "Orders & Shopping",
      question: "Can I cancel an order?",
      answer:
        "Cancellation depends on the order status. If your order has not yet been processed or dispatched, contact the shop or VILORA support as soon as possible.",
    },
    {
      id: "faq-payments",
      category: "Payments & Refunds",
      question: "What payment options are available?",
      answer:
        "Available payment methods may include online payments and other payment options enabled for your order. The payment options will be displayed during checkout.",
    },
    {
      id: "faq-payments",
      category: "Payments & Refunds",
      question: "What should I do if my payment fails?",
      answer:
        "Check your bank or payment application to verify the transaction. If money was deducted but the order was not confirmed, contact VILORA support with the transaction details.",
    },
    {
      id: "faq-payments",
      category: "Payments & Refunds",
      question: "How can I request a refund?",
      answer:
        "Contact our support team with your order number, payment details and reason for requesting a refund. Our team can help guide you through the process.",
    },
    {
      id: "faq-shop",
      category: "Shop Owners",
      question: "How can I register my shop on VILORA?",
      answer:
        "Select Shop Owner Registration, fill in your details and shop information, and submit your application. Complete any verification steps required to start selling.",
    },
    {
      id: "faq-shop",
      category: "Shop Owners",
      question: "How do I add products to my shop?",
      answer:
        "After logging into your shop-owner account, use your shop dashboard to add product names, descriptions, prices, images and available stock.",
    },
    {
      id: "faq-shop",
      category: "Shop Owners",
      question: "How can I manage customer orders?",
      answer:
        "Shop owners can use their dashboard to view incoming orders, update order status, manage products and monitor their sales.",
    },
    {
      id: "faq-delivery",
      category: "Delivery Partners",
      question: "How can I become a VILORA delivery partner?",
      answer:
        "Choose Delivery Partner Registration, enter your personal information and required details, and submit your registration for verification.",
    },
    {
      id: "faq-delivery",
      category: "Delivery Partners",
      question: "How do I receive delivery orders?",
      answer:
        "After your account is approved, log into your delivery dashboard, set your availability and view delivery requests assigned or available to you.",
    },
    {
      id: "faq-account",
      category: "Account & Profile",
      question: "How do I create a VILORA account?",
      answer:
        "Go to Login and choose the registration option for the account type you need. Fill in the required details and complete the registration process.",
    },
    {
      id: "faq-account",
      category: "Account & Profile",
      question: "What if I cannot log in?",
      answer:
        "Check that your email, phone number and password are correct. If you still cannot access your account, contact VILORA support for assistance.",
    },
    {
      id: "faq-safety",
      category: "Safety & Trust",
      question: "How can I report a problem or suspicious activity?",
      answer:
        "Contact VILORA support and describe the issue clearly. Include relevant order details or information that can help our team investigate.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const text = `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="vilora-help-page">

      {/* NAVBAR */}
      <nav className="help-navbar">
        <Link to="/" className="help-logo">
          <span className="help-logo-icon">
            <ShoppingBag size={21} />
          </span>
          <span>
            VILORA
            <small>Local Shops. One Digital Marketplace.</small>
          </span>
        </Link>

        <div className={`help-nav-links ${menuOpen ? "active" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <a href="#help-faq">Help Center</a>
        </div>

        <Link to="/customer/login" className="help-login-btn">
          Login <ArrowUpRight size={16} />
        </Link>

        <button
          className="help-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* HERO */}
      <section className="help-hero">

        <div className="help-hero-content">
          <span className="help-hero-label">
            <HelpCircle size={16} />
            VILORA HELP CENTER
          </span>

          <h1>
            How can we
            <span> help you?</span>
          </h1>

          <p>
            Find answers to your questions about shopping, orders,
            payments, shops and deliveries. We're here to make your
            experience simple and smooth.
          </p>

          <div className="help-search-box">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search for help, orders, payments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                Clear
              </button>
            )}
          </div>

          <div className="help-popular-searches">
            <span>Popular:</span>
            <button onClick={() => setSearch("order")}>Orders</button>
            <button onClick={() => setSearch("payment")}>Payments</button>
            <button onClick={() => setSearch("registration")}>Registration</button>
          </div>
        </div>

        <div className="help-hero-visual">

          <div className="help-visual-circle"></div>

          <div className="help-visual-card">
            <div className="help-visual-top">
              <span className="help-visual-icon">
                <HelpCircle size={27} />
              </span>
              <span className="help-online">
                <span></span> Support available
              </span>
            </div>

            <h3>We're here to help!</h3>

            <p>
              Your local marketplace, supported by people who care.
            </p>

            <div className="help-visual-options">
              <div>
                <Mail size={17} />
                <span>Email support</span>
                <ArrowUpRight size={15} />
              </div>

              <div>
                <MessageCircle size={17} />
                <span>Chat support</span>
                <ArrowUpRight size={15} />
              </div>
            </div>
          </div>

          <div className="help-floating help-float-one">
            <PackageCheck size={18} />
            Order assistance
          </div>

          <div className="help-floating help-float-two">
            <ShieldCheck size={18} />
            Trusted support
          </div>

        </div>
      </section>

      {/* HELP CATEGORIES */}
      <section className="help-categories-section">

        <div className="help-section-heading">
          <span className="help-section-label">BROWSE HELP TOPICS</span>
          <h2>What do you need help with?</h2>
          <p>Choose a topic to find answers quickly.</p>
        </div>

        <div className="help-category-grid">
          {helpCategories.map((category, index) => (
            <a
              key={index}
              href={category.link}
              className="help-category-card"
            >
              <div className={`help-category-icon ${category.color}`}>
                {category.icon}
              </div>

              <h3>{category.title}</h3>

              <p>{category.description}</p>

              <span className="help-category-arrow">
                Explore help <ArrowRight size={16} />
              </span>
            </a>
          ))}
        </div>

      </section>

      {/* FAQ SECTION */}
      <section className="help-faq-section" id="help-faq">

        <div className="help-section-heading">
          <span className="help-section-label">FREQUENTLY ASKED QUESTIONS</span>
          <h2>Quick answers to common questions</h2>
          <p>Find the information you need without waiting.</p>
        </div>

        {search && (
          <div className="help-search-result-label">
            Showing results for: <strong>"{search}"</strong>
          </div>
        )}

        <div className="help-faq-list">

          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <details className="help-faq-item" key={index}>
                <summary>
                  <span>{faq.question}</span>
                  <ChevronDown size={19} />
                </summary>

                <p>{faq.answer}</p>
              </details>
            ))
          ) : (
            <div className="help-no-results">
              <Search size={30} />
              <h3>No help articles found</h3>
              <p>
                Try a different keyword or contact our support team.
              </p>

              <Link to="/contact" className="help-no-results-btn">
                Contact Support <ArrowRight size={16} />
              </Link>
            </div>
          )}

        </div>

      </section>

      {/* QUICK SUPPORT */}
      <section className="help-quick-support">

        <div className="help-quick-support-inner">

          <div className="help-support-left">
            <div className="help-support-icon">
              <Headphones size={28} />
            </div>

            <div>
              <span>STILL NEED HELP?</span>
              <h2>We're just one message away.</h2>
              <p>
                Can't find your answer? Contact our support team directly.
              </p>
            </div>
          </div>

          <div className="help-support-actions">
            <a href="mailto:thevilora@gmail.com" className="help-email-btn">
              <Mail size={17} />
              Email Support
            </a>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="help-whatsapp-btn"
            >
              <MessageCircle size={17} />
              WhatsApp
            </a>
          </div>

        </div>

      </section>

      {/* SUPPORT INFORMATION */}
      <section className="help-contact-info-section">

        <div className="help-contact-info-grid">

          <div className="help-contact-info-item">
            <span className="help-contact-info-icon">
              <Mail size={20} />
            </span>

            <div>
              <small>EMAIL SUPPORT</small>
              <a href="mailto:thevilora@gmail.com">
                thevilora@gmail.com
              </a>
            </div>
          </div>

          <div className="help-contact-info-item">
            <span className="help-contact-info-icon orange">
              <Phone size={20} />
            </span>

            <div>
              <small>CALL SUPPORT</small>
              <a href="tel:+916305348465">
                6305348465
              </a>
            </div>
          </div>

          <div className="help-contact-info-item">
            <span className="help-contact-info-icon green">
              <MessageCircle size={20} />
            </span>

            <div>
              <small>WHATSAPP SUPPORT</small>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
              >
                Chat with VILORA
              </a>
            </div>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="help-footer">

        <div className="help-footer-main">

          <div className="help-footer-brand">
            <Link to="/" className="help-logo footer-help-logo">
              <span className="help-logo-icon">
                <ShoppingBag size={21} />
              </span>
              <span>
                VILORA
                <small>Local Shops. One Digital Marketplace.</small>
              </span>
            </Link>

            <p>
              Bringing village businesses, customers, and communities
              together through one digital marketplace.
            </p>
          </div>

          <div className="help-footer-column">
            <h4>Explore</h4>
            <Link to="/">Home</Link>
            <Link to="/about">About VILORA</Link>
            <Link to="/contact">Contact Us</Link>
          </div>

          <div className="help-footer-column">
            <h4>Support</h4>
            <a href="#help-faq">FAQs</a>
            <Link to="/contact">Contact Support</Link>
            <a href="mailto:thevilora@gmail.com">Email Us</a>
          </div>

          <div className="help-footer-column">
            <h4>Join VILORA</h4>
            <Link to="/customer/login">Login</Link>
            <Link to="/shop/register">Become a Shop</Link>
            <Link to="/delivery/register">Become a Partner</Link>
          </div>

        </div>

        <div className="help-footer-bottom">
          <p>© {new Date().getFullYear()} VILORA. All rights reserved.</p>
          <span>Local shops. Stronger communities. ❤️</span>
        </div>

      </footer>

    </div>
  );
}

export default Help;
