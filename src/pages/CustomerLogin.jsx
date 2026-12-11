
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Store,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck
} from "lucide-react";
import "./CustomerLogin.css";

const API = "https://villora-backend.onrender.com/api/customers/login";

export default function CustomerLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim();

    if (!email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password: form.password
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          "Invalid email or password."
        );
      }

      const customerId = data.customerId ?? data.id;

      if (customerId == null) {
        throw new Error(
          "Customer ID was not returned by the server."
        );
      }

      const customerData = {
        id: customerId,
        customerId,
        fullName: data.fullName || "",
        email: data.email || email,
        phone: data.phone || "",
        address: data.address || "",
        photoUrl: data.photoUrl || ""
      };

      // Clear previous customer session
      localStorage.removeItem("customer");
      sessionStorage.removeItem("customer");

      localStorage.removeItem("customerEmail");
      sessionStorage.removeItem("customerEmail");

      const storage = remember ? localStorage : sessionStorage;

      storage.setItem(
        "customer",
        JSON.stringify(customerData)
      );

      storage.setItem(
        "customerEmail",
        customerData.email
      );

      navigate("/customer/dashboard", {
        replace: true,
        state: { customer: customerData }
      });

    } catch (err) {
      console.error("Customer login error:", err);
      setError(
        err.message || "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vilora-login-page">

      <section className="login-left">
        <Link to="/" className="login-brand">
          <span className="login-brand-icon">
            <Store size={25} />
          </span>
          VILORA
        </Link>

        <div className="login-left-content">
          <span className="login-eyebrow">
            YOUR VILLAGE MARKETPLACE
          </span>

          <h1>
            Welcome to your
            <br />
            <span>local marketplace.</span>
          </h1>

          <p>
            Discover fresh products, support local shops,
            and enjoy convenient shopping right from your home.
          </p>

          <div className="login-feature">
            <span>🛍️</span>
            <div>
              <strong>Shop Local</strong>
              <small>Discover products from nearby shops.</small>
            </div>
          </div>

          <div className="login-feature">
            <span>🚚</span>
            <div>
              <strong>Local Delivery</strong>
              <small>Get your orders delivered to your doorstep.</small>
            </div>
          </div>

          <div className="login-feature">
            <span>💚</span>
            <div>
              <strong>Support Local Businesses</strong>
              <small>Help your village shops grow.</small>
            </div>
          </div>
        </div>

        <div className="login-left-footer">
          © {new Date().getFullYear()} VILORA. All rights reserved.
        </div>
      </section>

      <section className="login-right">
        <div className="login-form-wrapper">

          <Link to="/" className="login-mobile-brand">
            <Store size={22} /> VILORA
          </Link>

          <div className="login-heading">
            <span>CUSTOMER ACCOUNT</span>
            <h2>Welcome Back!</h2>
            <p>Login to continue shopping with VILORA.</p>
          </div>

          {error && (
            <div className="login-alert error" role="alert">
              {error}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>

            <div className="login-input-group">
              <label htmlFor="customer-email">
                Email Address
              </label>

              <div className="login-input">
                <Mail size={19} />

                <input
                  id="customer-email"
                  type="email"
                  name="email"
                  placeholder="Enter your registered email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label htmlFor="customer-password">
                Password
              </label>

              <div className="login-input">
                <Lock size={19} />

                <input
                  id="customer-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="login-eye"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>

              <Link to="/customer/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  <LogIn size={19} />
                  Login to Your Account
                </>
              )}
            </button>

          </form>

          <div className="login-register">
            Don't have an account?
            <Link to="/customer/register">
              <UserPlus size={16} />
              Create Account
            </Link>
          </div>

          <div className="login-security">
            <ShieldCheck size={17} />
            Your account information is protected.
          </div>

        </div>
      </section>
    </div>
  );
}
