
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Phone,
  MessageCircle,
  Clock,
  Send,
  Headphones,
  ShoppingBag,
  Store,
  Truck,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import "./Contact.css";

function Contact() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const email = "vilora@gmail.com";

    const mailSubject = encodeURIComponent(
      `VILORA Contact - ${formData.subject}`
    );

    const mailBody = encodeURIComponent(
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n\n` +
      `Subject: ${formData.subject}\n\n` +
      `Message:\n${formData.message}`
    );

    window.location.href = `mailto:${email}?subject=${mailSubject}&body=${mailBody}`;
  };

  const whatsappLink =
    "https://wa.me/916305348465";

  return (
    <div className="vilora-contact-page">

      {/* NAVBAR */}
      <nav className="contact-navbar">
        <Link to="/" className="contact-logo">
          <span className="contact-logo-icon">
            <ShoppingBag size={21} />
          </span>
          <span>
            VILORA
            <small>Local Shops. One Digital Marketplace.</small>
          </span>
        </Link>

        <div className={`contact-nav-links ${menuOpen ? "active" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <a href="#contact-details">Contact</a>
          <a href="#contact-faq">Help</a>
        </div>

        <Link to="/customer/login" className="contact-nav-login">
          Login <ArrowUpRight size={16} />
        </Link>

        <button
          className="contact-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* HERO */}
      <section className="contact-hero">
        <div className="contact-hero-content">

          <div className="contact-eyebrow">
            <span className="contact-eyebrow-dot"></span>
            WE'RE HERE FOR YOU
          </div>

          <h1>
            Let's make local
            <span> shopping better.</span>
          </h1>

          <p>
            Have a question, suggestion, or need help? We're always happy
            to hear from you. Reach out to our team and let's make your
            VILORA experience better.
          </p>

          <div className="contact-hero-buttons">
            <a href="#contact-form" className="contact-primary-btn">
              Send us a message
              <ArrowRight size={18} />
            </a>

            <a href={whatsappLink} target="_blank" rel="noreferrer"
              className="contact-secondary-btn">
              <MessageCircle size={18} />
              WhatsApp us
            </a>
          </div>

          <div className="contact-hero-trust">
            <div className="contact-trust-item">
              <span className="contact-trust-icon">
                <Headphones size={17} />
              </span>
              <div>
                <strong>Friendly Support</strong>
                <small>We're ready to help</small>
              </div>
            </div>

            <div className="contact-trust-item">
              <span className="contact-trust-icon">
                <Clock size={17} />
              </span>
              <div>
                <strong>Quick Response</strong>
                <small>We value your time</small>
              </div>
            </div>
          </div>

        </div>

        <div className="contact-hero-visual">
          <div className="contact-visual-circle"></div>

          <div className="contact-visual-card contact-card-main">
            <div className="contact-visual-icon">
              <MessageCircle size={30} />
            </div>

            <div>
              <span className="contact-visual-label">VILORA SUPPORT</span>
              <h3>How can we help?</h3>
              <p>We are just a message away.</p>
            </div>

            <div className="contact-visual-message">
              <span className="contact-message-dot"></span>
              Your local marketplace partner
            </div>
          </div>

          <div className="contact-floating-card contact-float-email">
            <Mail size={18} />
            <span>We're listening!</span>
          </div>

          <div className="contact-floating-card contact-float-phone">
            <Phone size={18} />
            <span>Talk to us</span>
          </div>

          <div className="contact-visual-decoration contact-decoration-one"></div>
          <div className="contact-visual-decoration contact-decoration-two"></div>
        </div>
      </section>

      {/* CONTACT INFORMATION */}
      <section className="contact-details-section" id="contact-details">

        <div className="contact-section-heading">
          <span className="contact-section-label">GET IN TOUCH</span>
          <h2>We'd love to hear from you.</h2>
          <p>
            Choose the easiest way to reach our team.
          </p>
        </div>

        <div className="contact-info-grid">

          {/* EMAIL */}
          <a
            href="mailto:vilora@gmail.com"
            className="contact-info-card"
          >
            <div className="contact-info-icon email-icon">
              <Mail size={23} />
            </div>

            <span className="contact-info-label">EMAIL US</span>

            <h3>vilora@gmail.com</h3>

            <p>Send us your questions or feedback anytime.</p>

            <span className="contact-info-action">
              Send Email <ArrowUpRight size={16} />
            </span>
          </a>

          {/* PHONE */}
          <a
            href="tel:+916305348465"
            className="contact-info-card"
          >
            <div className="contact-info-icon phone-icon">
              <Phone size={23} />
            </div>

            <span className="contact-info-label">CALL US</span>

            <h3>6305348465</h3>

            <p>Call us for assistance and enquiries.</p>

            <span className="contact-info-action">
              Call Now <ArrowUpRight size={16} />
            </span>
          </a>

          {/* WHATSAPP */}
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="contact-info-card"
          >
            <div className="contact-info-icon whatsapp-icon">
              <MessageCircle size={23} />
            </div>

            <span className="contact-info-label">WHATSAPP</span>

            <h3>Chat With Us</h3>

            <p>Connect with our team directly on WhatsApp.</p>

            <span className="contact-info-action">
              Start Chat <ArrowUpRight size={16} />
            </span>
          </a>

        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="contact-form-section" id="contact-form">

        <div className="contact-form-left">
          <span className="contact-section-label">SEND A MESSAGE</span>

          <h2>
            Your voice
            <span> matters to us.</span>
          </h2>

          <p>
            Tell us what you need. Whether you're a customer, shop owner,
            delivery partner, or someone interested in VILORA, our team is
            here to help.
          </p>

          <div className="contact-form-benefits">

            <div className="contact-benefit">
              <span><ShoppingBag size={19} /></span>
              <div>
                <strong>Customer Support</strong>
                <p>Shopping, orders, and account assistance.</p>
              </div>
            </div>

            <div className="contact-benefit">
              <span><Store size={19} /></span>
              <div>
                <strong>Shop Owner Support</strong>
                <p>Business registration and marketplace help.</p>
              </div>
            </div>

            <div className="contact-benefit">
              <span><Truck size={19} /></span>
              <div>
                <strong>Delivery Partner Support</strong>
                <p>Delivery, account, and partner enquiries.</p>
              </div>
            </div>

          </div>
        </div>

        {/* FORM */}
        <div className="contact-form-card">

          <div className="contact-form-card-header">
            <div>
              <h3>Send us a message</h3>
              <p>Fill in the details below.</p>
            </div>

            <div className="contact-form-header-icon">
              <Send size={20} />
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="contact-form-row">

              <div className="contact-form-group">
                <label htmlFor="contact-name">Full Name</label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-email">Email Address</label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="contact-form-group">
              <label htmlFor="contact-subject">Subject</label>

              <input
                id="contact-subject"
                type="text"
                name="subject"
                placeholder="What is this regarding?"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contact-form-group">
              <label htmlFor="contact-message">Your Message</label>

              <textarea
                id="contact-message"
                name="message"
                rows="5"
                placeholder="Write your message here..."
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <button type="submit" className="contact-submit-btn">
              Send Message
              <ArrowRight size={18} />
            </button>

            <p className="contact-form-note">
              <Mail size={14} />
              Your message will open in your email application.
            </p>

          </form>
        </div>

      </section>

      {/* SUPPORT BANNER */}
      <section className="contact-support-banner">

        <div className="contact-support-content">
          <div className="contact-support-icon">
            <Headphones size={27} />
          </div>

          <div>
            <span>NEED QUICK HELP?</span>
            <h2>Let's talk directly.</h2>
            <p>Connect with us through WhatsApp for a convenient conversation.</p>
          </div>
        </div>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="contact-support-btn"
        >
          Chat on WhatsApp
          <ArrowUpRight size={18} />
        </a>

      </section>

      {/* FAQ */}
      <section className="contact-faq-section" id="contact-faq">

        <div className="contact-faq-heading">
          <span className="contact-section-label">COMMON QUESTIONS</span>
          <h2>Need a little help?</h2>
          <p>Here are some quick answers to help you.</p>
        </div>

        <div className="contact-faq-list">

          <details className="contact-faq-item">
            <summary>
              How can I contact VILORA?
              <ChevronDown size={19} />
            </summary>
            <p>
              You can contact us through email at vilora@gmail.com,
              call us at 6305348465, or send us a WhatsApp message.
            </p>
          </details>

          <details className="contact-faq-item">
            <summary>
              How can my shop join VILORA?
              <ChevronDown size={19} />
            </summary>
            <p>
              Local shop owners can join our platform through the Shop Owner
              registration option. Our platform helps local shops reach
              customers in their nearby villages and communities.
            </p>
          </details>

          <details className="contact-faq-item">
            <summary>
              How can I become a delivery partner?
              <ChevronDown size={19} />
            </summary>
            <p>
              Interested delivery partners can register through the
              Delivery Partner registration section on VILORA.
            </p>
          </details>

          <details className="contact-faq-item">
            <summary>
              What should I do if I have an order problem?
              <ChevronDown size={19} />
            </summary>
            <p>
              Contact our support team using the phone number or email
              above. Please include your order details so we can assist you.
            </p>
          </details>

        </div>
      </section>

  {/* FOOTER */}
  <footer className="contact-footer">

    <div className="contact-footer-main">

      <div className="contact-footer-brand">
        <Link to="/" className="contact-logo footer-logo">
          <span className="contact-logo-icon">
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

      <div className="contact-footer-column">
        <h4>Explore</h4>
        <Link to="/">Home</Link>
        <Link to="/about">About Us</Link>
      </div>

      <div className="contact-footer-column">
        <h4>Contact</h4>
        <a href="mailto:vilora@gmail.com">vilora@gmail.com</a>
        <a href="tel:+916305348465">6305348465</a>
        <a href={whatsappLink} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
      </div>

      <div className="contact-footer-column">
        <h4>Join VILORA</h4>
        <Link to="/shop/register">Become a Shop</Link>
        <Link to="/delivery/register">Become a Partner</Link>
        <Link to="/customer/login">Login</Link>
      </div>

    </div>

    <div className="contact-footer-bottom">
      <p>© {new Date().getFullYear()} VILORA. All rights reserved.</p>
      <span>Built for local communities. ❤️</span>
    </div>

  </footer>

  </div>
  );
}

export default Contact;
